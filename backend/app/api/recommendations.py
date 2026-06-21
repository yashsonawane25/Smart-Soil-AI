from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.core.security import get_current_user_payload
from backend.app.schemas.schemas import RecommendationRequest, RecommendationResponse, RecommendationListResponse
from backend.app.repositories.db_repositories import RecommendationRepository, DeviceRepository
from backend.app.services.inference import inference_engine
from backend.app.services.rules import AgronomicRulesEngine
from backend.app.models.models import Recommendation
import uuid
from typing import List

router = APIRouter(prefix="/recommendations", tags=["AI Advisory Engine"])

@router.post("/calculate", response_model=RecommendationResponse)
async def calculate_recommendation(
    req: RecommendationRequest,
    current_user: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    """
    On-the-fly execution of the AI recommendation engines.
    Does not save to database (used for what-if scenarios in the dashboard).
    """
    try:
        # Run ML Recommendation models
        crop_res = inference_engine.predict_crop(
            req.n, req.p, req.k, req.ph, req.temperature, req.humidity, req.rainfall
        )
        
        # Predict fertilizer recommendation
        fert_res = inference_engine.predict_fertilizer(
            req.temperature, req.humidity, req.moisture, 
            req.soil_type, req.crop_type, req.n, req.k, req.p
        )
        
        # Score Soil Health
        soil_res = AgronomicRulesEngine.calculate_soil_health(
            req.n, req.p, req.k, req.ph, req.moisture
        )
        
        # Calculate water requirement
        irrig_res = AgronomicRulesEngine.calculate_irrigation(
            req.moisture, req.temperature, req.humidity, req.rainfall
        )

        return RecommendationResponse(
            crop_recommended=crop_res["crop"],
            crop_confidence=crop_res["confidence"],
            why_crop=crop_res["explanation"],
            fertilizer_recommended=fert_res["fertilizer"],
            fertilizer_quantity=fert_res["quantity"],
            fertilizer_method=fert_res["method"],
            fertilizer_reasoning=fert_res["reasoning"],
            soil_score=soil_res["score"],
            soil_health_category=soil_res["category"],
            soil_improvements=soil_res["improvements"],
            water_requirement=irrig_res["requirement"],
            urgency_level=irrig_res["urgency"],
            irrigation_schedule=irrig_res["schedule"],
            estimated_water_volume=irrig_res["volume"]
        )
    except Exception as e:
         raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error computing recommendations: {str(e)}"
        )

@router.get("/recent", response_model=List[RecommendationListResponse])
async def list_recent_recommendations(
    current_user: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieves logged AI model recommendations.
    """
    rec_repo = RecommendationRepository(db)
    user_role = current_user.get("role")
    user_id = uuid.UUID(current_user.get("sub"))

    if user_role in ["admin", "agronomist"]:
        # View all records
        # SQLAlchemy doesn't support get_all easily without custom query, we can query by device
        # Or we write a custom select in repository
        from sqlalchemy import select
        from backend.app.models.models import Recommendation as DBRec
        result = await db.execute(select(DBRec).order_by(DBRec.created_at.desc()))
        return list(result.scalars().all())
    else:
        # Farmer gets their own logs
        return await rec_repo.get_by_farmer(user_id)
