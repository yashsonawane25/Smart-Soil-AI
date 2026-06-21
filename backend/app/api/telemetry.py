from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.schemas.schemas import SensorReadingCreate, SensorReadingResponse
from backend.app.repositories.db_repositories import DeviceRepository, SensorReadingRepository, AlertRepository, RecommendationRepository
from backend.app.models.models import SensorReading, Alert, Recommendation
from backend.app.services.inference import inference_engine
from backend.app.services.rules import AgronomicRulesEngine
from backend.app.websocket.websocket_manager import ws_manager
from datetime import datetime, timezone
import json

router = APIRouter(prefix="/telemetry", tags=["Telemetry & IoT Gateway"])

@router.post("/", response_model=SensorReadingResponse, status_code=status.HTTP_201_CREATED)
async def post_telemetry(
    reading_in: SensorReadingCreate,
    authorization: str = Header(None),
    x_device_token: str = Header(None),
    db: AsyncSession = Depends(get_db)
):
    # Retrieve Gateway Token from headers
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    elif x_device_token:
        token = x_device_token
        
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Device authentication token missing in headers"
        )

    # Validate Device
    device_repo = DeviceRepository(db)
    device = await device_repo.get_by_token(token)
    if not device:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid device gateway token"
        )

    # 1. Update Device status to Online
    await device_repo.update_status(device.id, "online")

    # 2. Record Sensor Telemetry
    reading = SensorReading(
        device_id=device.id,
        temperature=reading_in.temperature,
        humidity=reading_in.humidity,
        moisture=reading_in.moisture,
        soil_type=reading_in.soil_type,
        crop_type=reading_in.crop_type,
        n=reading_in.n,
        p=reading_in.p,
        k=reading_in.k,
        ph=reading_in.ph,
        rainfall=reading_in.rainfall
    )
    sensor_repo = SensorReadingRepository(db)
    recorded_reading = await sensor_repo.create(reading)

    # 3. Trigger Soil Health and AI Engines
    soil_res = AgronomicRulesEngine.calculate_soil_health(
        reading_in.n, reading_in.p, reading_in.k, reading_in.ph, reading_in.moisture
    )
    
    crop_res = inference_engine.predict_crop(
        reading_in.n, reading_in.p, reading_in.k, reading_in.ph, 
        reading_in.temperature, reading_in.humidity, reading_in.rainfall
    )
    
    fert_res = inference_engine.predict_fertilizer(
        reading_in.temperature, reading_in.humidity, reading_in.moisture, 
        reading_in.soil_type, reading_in.crop_type, reading_in.n, reading_in.k, reading_in.p
    )
    
    irrig_res = AgronomicRulesEngine.calculate_irrigation(
        reading_in.moisture, reading_in.temperature, reading_in.humidity, reading_in.rainfall
    )

    # 4. Save Recommendations to database
    rec_repo = RecommendationRepository(db)
    db_rec = Recommendation(
        device_id=device.id,
        farmer_id=device.farmer_id,
        crop_recommended=crop_res["crop"],
        crop_confidence=crop_res["confidence"],
        fertilizer_recommended=fert_res["fertilizer"],
        soil_score=soil_res["score"],
        soil_health_category=soil_res["category"],
        water_requirement=irrig_res["requirement"]
    )
    await rec_repo.create(db_rec)

    # 5. Check for Anomalies and trigger Alerts
    anomalies = AgronomicRulesEngine.check_telemetry_anomalies(reading_in.model_dump())
    alert_repo = AlertRepository(db)
    triggered_alerts = []
    
    for anomaly in anomalies:
        alert = Alert(
            device_id=device.id,
            type=anomaly["type"],
            message=anomaly["message"],
            severity=anomaly["severity"],
            status="unread"
        )
        saved_alert = await alert_repo.create(alert)
        triggered_alerts.append({
            "id": str(saved_alert.id),
            "device_id": str(device.id),
            "device_name": device.name,
            "type": anomaly["type"],
            "message": anomaly["message"],
            "severity": anomaly["severity"],
            "created_at": datetime.now(timezone.utc).isoformat()
        })

    # 6. WebSocket Live Telemetry Broadcast
    telemetry_payload = {
        "event": "telemetry",
        "device_id": str(device.id),
        "device_name": device.name,
        "temperature": reading_in.temperature,
        "humidity": reading_in.humidity,
        "moisture": reading_in.moisture,
        "ph": reading_in.ph,
        "n": reading_in.n,
        "p": reading_in.p,
        "k": reading_in.k,
        "soil_score": soil_res["score"],
        "soil_category": soil_res["category"],
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "alerts": triggered_alerts
    }
    await ws_manager.broadcast(telemetry_payload)

    # Complete request commit via dependency session manager
    return recorded_reading
