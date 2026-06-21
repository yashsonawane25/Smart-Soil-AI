from pydantic import BaseModel, EmailStr, Field
from uuid import UUID
from datetime import datetime
from typing import Optional, List

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    name: str = Field(..., min_length=2)
    role: Optional[str] = "farmer" # admin, farmer, agronomist

class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    role: str
    name: str
    email: str

class TokenRefresh(BaseModel):
    refresh_token: str

# Device Schemas
class DeviceCreate(BaseModel):
    name: str
    token: str
    farmer_id: Optional[UUID] = None

class DeviceResponse(BaseModel):
    id: UUID
    name: str
    token: str
    status: str
    farmer_id: Optional[UUID] = None
    last_seen_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Sensor Reading Schemas
class SensorReadingCreate(BaseModel):
    temperature: float
    humidity: float
    moisture: float
    soil_type: str # Black, Clayey, Loamy, Red, Sandy
    crop_type: str # Maize, Sugarcane, Cotton, Tobacco, Paddy, Barley, Wheat, Millets, Oil seeds, Pulses, Ground Nuts
    n: float
    p: float
    k: float
    ph: float
    rainfall: float

class SensorReadingResponse(BaseModel):
    id: UUID
    device_id: UUID
    temperature: float
    humidity: float
    moisture: float
    soil_type: str
    crop_type: str
    n: float
    p: float
    k: float
    ph: float
    rainfall: float
    created_at: datetime

    class Config:
        from_attributes = True

# Alert Schemas
class AlertResponse(BaseModel):
    id: UUID
    device_id: UUID
    type: str
    message: str
    severity: str
    status: str
    resolved_at: Optional[datetime] = None
    resolved_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Recommendation Schemas
class RecommendationRequest(BaseModel):
    device_id: Optional[UUID] = None
    temperature: float
    humidity: float
    moisture: float
    soil_type: str # Black, Clayey, Loamy, Red, Sandy
    crop_type: str # Maize, etc.
    n: float
    p: float
    k: float
    ph: float
    rainfall: float

class RecommendationResponse(BaseModel):
    crop_recommended: str
    crop_confidence: float
    why_crop: str
    fertilizer_recommended: str
    fertilizer_quantity: str # e.g. "200 kg/hectare"
    fertilizer_method: str # e.g. "Broadcasting"
    fertilizer_reasoning: str
    soil_score: float
    soil_health_category: str # Optimal, Good, Fair, Poor
    soil_improvements: List[str]
    water_requirement: str # High, Moderate, Low
    urgency_level: str # Low, Medium, High, Critical
    irrigation_schedule: str # e.g. "Every 2 days"
    estimated_water_volume: str # e.g. "1500 Liters"

class RecommendationListResponse(BaseModel):
    id: UUID
    device_id: Optional[UUID] = None
    farmer_id: UUID
    crop_recommended: str
    crop_confidence: float
    fertilizer_recommended: str
    soil_score: float
    soil_health_category: str
    water_requirement: str
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard Stats Schemas
class TelemetryDataPoint(BaseModel):
    timestamp: datetime
    temperature: float
    humidity: float
    moisture: float
    ph: float

class DashboardStats(BaseModel):
    soil_score: float
    soil_category: str
    device_status: str
    active_alerts_count: int
    recent_readings: List[TelemetryDataPoint]
