from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, get_current_user_payload
from backend.app.schemas.schemas import UserCreate, UserResponse, UserLogin, Token, TokenRefresh
from backend.app.repositories.db_repositories import UserRepository
from backend.app.models.models import User
import uuid

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    user_repo = UserRepository(db)
    existing = await user_repo.get_by_email(user_in.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists"
        )
    
    # Restrict admin creation via registration endpoint
    if user_in.role == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin user creation is restricted"
        )
        
    hashed = hash_password(user_in.password)
    user = User(
        email=user_in.email,
        hashed_password=hashed,
        name=user_in.name,
        role=user_in.role or "farmer"
    )
    created_user = await user_repo.create(user)
    return created_user

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(credentials.email)
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is deactivated"
        )

    # JWT Payloads
    payload = {"sub": str(user.id), "email": user.email, "role": user.role}
    access_token = create_access_token(payload)
    refresh_token = create_refresh_token(payload)
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        role=user.role,
        name=user.name,
        email=user.email
    )

@router.post("/refresh", response_model=Token)
async def refresh(refresh_in: TokenRefresh, db: AsyncSession = Depends(get_db)):
    # Decode refresh token
    from backend.app.core.security import decode_token
    payload = decode_token(refresh_in.refresh_token, expected_type="refresh")
    user_id_str = payload.get("sub")
    
    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token payload"
        )
        
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(uuid.UUID(user_id_str))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or deactivated"
        )

    new_payload = {"sub": str(user.id), "email": user.email, "role": user.role}
    access_token = create_access_token(new_payload)
    refresh_token = create_refresh_token(new_payload)
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        role=user.role,
        name=user.name,
        email=user.email
    )

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user_payload), db: AsyncSession = Depends(get_db)):
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(uuid.UUID(current_user.get("sub")))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user
