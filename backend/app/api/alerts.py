from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.core.security import get_current_user_payload
from backend.app.schemas.schemas import AlertResponse
from backend.app.repositories.db_repositories import AlertRepository, DeviceRepository
import uuid
from typing import List, Optional

router = APIRouter(prefix="/alerts", tags=["Alarms & Notifications"])

@router.get("/", response_model=List[AlertResponse])
async def list_alerts(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    device_id: Optional[uuid.UUID] = None,
    current_user: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    alert_repo = AlertRepository(db)
    user_role = current_user.get("role")
    user_id = uuid.UUID(current_user.get("sub"))

    if user_role in ["admin", "agronomist"]:
        # Admin / Agronomist can view all alerts
        return await alert_repo.get_filtered(status, severity, device_id)
    else:
        # Farmers can only view alerts for devices they own
        device_repo = DeviceRepository(db)
        my_devices = await device_repo.get_by_farmer(user_id)
        my_device_ids = {d.id for d in my_devices}
        
        # If device_id is specified in filter, check permission
        if device_id:
            if device_id not in my_device_ids:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You do not have permission to view alerts for this device"
                )
            return await alert_repo.get_filtered(status, severity, device_id)
        else:
            # Aggregate all my device alerts
            all_alerts = []
            for d_id in my_device_ids:
                d_alerts = await alert_repo.get_filtered(status, severity, d_id)
                all_alerts.extend(d_alerts)
            # Sort by created_at desc
            all_alerts.sort(key=lambda x: x.created_at, reverse=True)
            return all_alerts

@router.post("/{alert_id}/resolve", response_model=AlertResponse)
async def resolve_alert(
    alert_id: uuid.UUID,
    current_user: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    alert_repo = AlertRepository(db)
    alert = await alert_repo.get_by_id(alert_id)
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )
        
    user_role = current_user.get("role")
    user_id = uuid.UUID(current_user.get("sub"))

    # Farmers can only resolve alerts for devices they own
    if user_role not in ["admin", "agronomist"]:
        device_repo = DeviceRepository(db)
        device = await device_repo.get_by_id(alert.device_id)
        if not device or device.farmer_id != user_id:
             raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to resolve this device's alert"
            )
             
    resolved = await alert_repo.resolve_alert(alert_id, user_id)
    
    # Broadcast alert update to update frontend alert count
    from backend.app.websocket.websocket_manager import ws_manager
    await ws_manager.broadcast({
        "event": "alert_resolved",
        "alert_id": str(alert_id),
        "resolved_by": str(user_id)
    })
    
    return resolved
