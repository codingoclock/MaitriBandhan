"""
Monthly Guidance Routes
Provides month-specific pregnancy guidance with doctor note context
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
import logging

from ..models.schemas import MonthlyGuidanceRequest
from ..services.guidance_service import get_guidance_service
from ..services.doctor_note_service import get_doctor_note_service
from ..database.db import get_db

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/guidance", tags=["guidance"])


@router.post("/monthly")
async def get_monthly_guidance(
    request: MonthlyGuidanceRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Get personalized monthly pregnancy guidance
    
    If use_doctor_notes is True:
    - System retrieves user's latest doctor note
    - Customizes advice based on detected conditions
    - Adjusts diet/precautions based on medical data
    """
    try:
        guidance_service = get_guidance_service()
        doctor_note_service = get_doctor_note_service()

        # Get doctor note context if requested
        medical_context = None
        if request.use_doctor_notes:
            medical_context = await doctor_note_service.get_latest_doctor_note_for_user(
                request.user_id, db
            )

        # Generate guidance
        guidance = await guidance_service.get_monthly_guidance(
            pregnancy_month=request.pregnancy_month,
            medical_context=medical_context,
        )

        return guidance

    except Exception as e:
        logger.error(f"Error generating monthly guidance: {str(e)}")
        raise HTTPException(status_code=500, detail="Error generating guidance")


@router.get("/month/{month}")
async def get_guidance_for_month(
    month: int,
    user_id: str = None,
    db: AsyncSession = Depends(get_db),
):
    """Get guidance for a specific pregnancy month"""
    try:
        if month < 1 or month > 9:
            raise HTTPException(status_code=400, detail="Month must be between 1 and 9")

        guidance_service = get_guidance_service()
        doctor_note_service = get_doctor_note_service()

        # Get doctor note context
        medical_context = None
        if user_id:
            medical_context = await doctor_note_service.get_latest_doctor_note_for_user(
                user_id, db
            )

        # Generate guidance
        guidance = await guidance_service.get_monthly_guidance(
            pregnancy_month=month,
            medical_context=medical_context,
        )

        return guidance

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting guidance: {str(e)}")
        raise HTTPException(status_code=500, detail="Error getting guidance")
