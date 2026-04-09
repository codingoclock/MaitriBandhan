"""
Chatbot Routes with Doctor Note Context Integration
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
import logging
from typing import Optional

from ..models.schemas import ChatbotContextRequest
from ..services.doctor_note_service import get_doctor_note_service
from ..services.chatbot_service import get_chatbot_service
from ..database.db import get_db

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chat", tags=["chatbot"])


@router.post("/message")
async def send_message(
    request: ChatbotContextRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Send a message to chatbot with optional doctor note context
    
    If include_doctor_note is True, the system will:
    1. Retrieve latest doctor note for user
    2. Include relevant medical context in chatbot response
    3. Provide personalized answers based on doctor's instructions
    """
    try:
        chatbot_service = get_chatbot_service()
        doctor_note_service = get_doctor_note_service()

        # Get doctor note context if requested
        doctor_note_context = None
        if request.include_doctor_note:
            doctor_note_context = await doctor_note_service.get_latest_doctor_note_for_user(
                request.user_id, db
            )

        # Get chatbot response with context
        response = await chatbot_service.get_response(
            user_id=request.user_id,
            message=request.message,
            doctor_note_context=doctor_note_context,
        )

        return response

    except Exception as e:
        logger.error(f"Chatbot error: {str(e)}")
        raise HTTPException(status_code=500, detail="Chatbot service error")


@router.get("/context/{user_id}")
async def get_chatbot_context(user_id: str, db: AsyncSession = Depends(get_db)):
    """
    Get the medical context for a user (doctor notes, conditions, etc.)
    Useful for debugging and UI display
    """
    try:
        doctor_note_service = get_doctor_note_service()
        latest_note = await doctor_note_service.get_latest_doctor_note_for_user(
            user_id, db
        )

        if not latest_note:
            return {"has_context": False, "context": None}

        return {
            "has_context": True,
            "context": {
                "conditions": latest_note.get("conditions", []),
                "warnings": latest_note.get("warnings", []),
                "instructions": latest_note.get("instructions", []),
                "uploaded_at": latest_note.get("uploaded_at"),
            },
        }

    except Exception as e:
        logger.error(f"Error getting chatbot context: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
