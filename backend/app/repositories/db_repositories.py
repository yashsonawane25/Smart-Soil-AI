from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, and_, desc
from datetime import datetime, timezone
from backend.app.models.models import User, Device, SensorReading, Alert, Recommendation

class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, user_id: UUID) -> Optional[User]:
        result = await self.db.execute(select(User).where(and_(User.id == user_id, User.deleted_at.is_(None))))
        return result.scalars().first()

    async def get_by_email(self, email: str) -> Optional[User]:
        result = await self.db.execute(select(User).where(and_(User.email == email, User.deleted_at.is_(None))))
        return result.scalars().first()

    async def create(self, user: User) -> User:
        self.db.add(user)
        await self.db.flush()
        return user

    async def get_all(self) -> List[User]:
        result = await self.db.execute(select(User).where(User.deleted_at.is_(None)))
        return list(result.scalars().all())

class DeviceRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, device_id: UUID) -> Optional[Device]:
        result = await self.db.execute(select(Device).where(and_(Device.id == device_id, Device.deleted_at.is_(None))))
        return result.scalars().first()

    async def get_by_token(self, token: str) -> Optional[Device]:
        result = await self.db.execute(select(Device).where(and_(Device.token == token, Device.deleted_at.is_(None))))
        return result.scalars().first()

    async def get_by_farmer(self, farmer_id: UUID) -> List[Device]:
        result = await self.db.execute(select(Device).where(and_(Device.farmer_id == farmer_id, Device.deleted_at.is_(None))))
        return list(result.scalars().all())

    async def create(self, device: Device) -> Device:
        self.db.add(device)
        await self.db.flush()
        return device

    async def get_all(self) -> List[Device]:
        result = await self.db.execute(select(Device).where(Device.deleted_at.is_(None)))
        return list(result.scalars().all())

    async def update_status(self, device_id: UUID, status: str) -> None:
        await self.db.execute(
            update(Device)
            .where(Device.id == device_id)
            .values(status=status, last_seen_at=datetime.now(timezone.utc))
        )

class SensorReadingRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, reading: SensorReading) -> SensorReading:
        self.db.add(reading)
        await self.db.flush()
        return reading

    async def get_recent_by_device(self, device_id: UUID, limit: int = 50) -> List[SensorReading]:
        result = await self.db.execute(
            select(SensorReading)
            .where(SensorReading.device_id == device_id)
            .order_by(desc(SensorReading.created_at))
            .limit(limit)
        )
        return list(result.scalars().all())

class AlertRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, alert_id: UUID) -> Optional[Alert]:
        result = await self.db.execute(select(Alert).where(and_(Alert.id == alert_id, Alert.deleted_at.is_(None))))
        return result.scalars().first()

    async def create(self, alert: Alert) -> Alert:
        self.db.add(alert)
        await self.db.flush()
        return alert

    async def get_active_by_device(self, device_id: UUID) -> List[Alert]:
        result = await self.db.execute(
            select(Alert)
            .where(and_(Alert.device_id == device_id, Alert.status == "unread", Alert.deleted_at.is_(None)))
        )
        return list(result.scalars().all())

    async def get_all_active(self) -> List[Alert]:
        result = await self.db.execute(
            select(Alert)
            .where(and_(Alert.status == "unread", Alert.deleted_at.is_(None)))
            .order_by(desc(Alert.created_at))
        )
        return list(result.scalars().all())

    async def get_filtered(self, status: Optional[str] = None, severity: Optional[str] = None, device_id: Optional[UUID] = None) -> List[Alert]:
        query = select(Alert).where(Alert.deleted_at.is_(None))
        if status:
            query = query.where(Alert.status == status)
        if severity:
            query = query.where(Alert.severity == severity)
        if device_id:
            query = query.where(Alert.device_id == device_id)
        query = query.order_by(desc(Alert.created_at))
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def resolve_alert(self, alert_id: UUID, user_id: UUID) -> Optional[Alert]:
        alert = await self.get_by_id(alert_id)
        if alert:
            alert.status = "resolved"
            alert.resolved_at = datetime.now(timezone.utc)
            alert.resolved_by = user_id
            await self.db.flush()
        return alert

class RecommendationRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, rec: Recommendation) -> Recommendation:
        self.db.add(rec)
        await self.db.flush()
        return rec

    async def get_by_farmer(self, farmer_id: UUID) -> List[Recommendation]:
        result = await self.db.execute(
            select(Recommendation)
            .where(Recommendation.farmer_id == farmer_id)
            .order_by(desc(Recommendation.created_at))
        )
        return list(result.scalars().all())

    async def get_by_device(self, device_id: UUID) -> List[Recommendation]:
        result = await self.db.execute(
            select(Recommendation)
            .where(Recommendation.device_id == device_id)
            .order_by(desc(Recommendation.created_at))
        )
        return list(result.scalars().all())
