from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.core.security import get_current_user_payload, RoleChecker
from backend.app.schemas.schemas import DeviceCreate, DeviceResponse
from backend.app.repositories.db_repositories import DeviceRepository, UserRepository
from backend.app.models.models import Device
import secrets
import uuid
from uuid import UUID
from typing import List

router = APIRouter(prefix="/devices", tags=["Devices"])

@router.get("/", response_model=List[DeviceResponse])
async def list_devices(current_user: dict = Depends(get_current_user_payload), db: AsyncSession = Depends(get_db)):
    device_repo = DeviceRepository(db)
    user_role = current_user.get("role")
    user_id = uuid.UUID(current_user.get("sub"))
    
    if user_role in ["admin", "agronomist"]:
        return await device_repo.get_all()
    else:
        return await device_repo.get_by_farmer(user_id)

@router.post("/", response_model=DeviceResponse, status_code=status.HTTP_201_CREATED)
async def create_device(device_in: DeviceCreate, current_user: dict = Depends(get_current_user_payload), db: AsyncSession = Depends(get_db)):
    device_repo = DeviceRepository(db)
    
    # Farmer ID assignment logic
    farmer_id = uuid.UUID(current_user.get("sub"))
    user_role = current_user.get("role")
    
    # Admins/agronomists can register devices on behalf of other farmers
    if user_role in ["admin", "agronomist"] and device_in.farmer_id:
        user_repo = UserRepository(db)
        target_farmer = await user_repo.get_by_id(device_in.farmer_id)
        if not target_farmer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Target farmer not found"
            )
        farmer_id = device_in.farmer_id

    # Check token conflicts
    token = device_in.token or f"smartsoil_tok_{secrets.token_hex(16)}"
    existing = await device_repo.get_by_token(token)
    if existing:
         raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A device with this token identifier already exists"
        )
         
    device = Device(
        name=device_in.name,
        token=token,
        farmer_id=farmer_id,
        status="offline"
    )
    
    created_device = await device_repo.create(device)
    return created_device

@router.delete("/{device_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_device(device_id: UUID, current_user: dict = Depends(get_current_user_payload), db: AsyncSession = Depends(get_db)):
    device_repo = DeviceRepository(db)
    device = await device_repo.get_by_id(device_id)
    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )
    
    user_role = current_user.get("role")
    user_id = uuid.UUID(current_user.get("sub"))
    
    # Access enforcement
    if user_role not in ["admin", "agronomist"] and device.farmer_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this device"
        )
        
    # Soft delete
    from datetime import datetime, timezone
    device.deleted_at = datetime.now(timezone.utc)
    # Also resolve active alerts
    from sqlalchemy import update, and_
    from backend.app.models.models import Alert
    await db.execute(
        update(Alert)
        .where(and_(Alert.device_id == device_id, Alert.status == "unread"))
        .values(status="resolved", resolved_at=datetime.now(timezone.utc), message="Device removed from workspace")
    )
    return
