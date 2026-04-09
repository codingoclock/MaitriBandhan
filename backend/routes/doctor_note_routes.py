"""
Doctor Note Routes
Endpoints for uploading and processing doctor notes
"""
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
import logging
import base64
import io

from ..models.schemas import DoctorNoteResponse, DoctorNoteRequest
from ..services.doctor_note_service import get_doctor_note_service
from ..database.db import get_db

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/doctor-note", tags=["doctor-note"])


# ──────────────────────────────────────────────────────────────────────
# JSON-based endpoint for file uploads (from frontend via Express)
# ──────────────────────────────────────────────────────────────────────
class DoctorNoteUploadJSON(BaseModel):
    file_base64: str
    file_name: str
    file_mime: str
    patient_name: str = "रोगी"
    pregnancy_month: int = None


@router.post("/upload", response_model=DoctorNoteResponse)
async def upload_doctor_note_json(
    payload: DoctorNoteUploadJSON,
    db: AsyncSession = Depends(get_db),
):
    """
    Upload and process a doctor's handwritten note via JSON with base64 file
    
    - Accepts base64-encoded image
    - Extracts handwritten text via OCR
    - Generates AI interpretation
    - Stores in database
    """
    try:
        # Validate file type
        allowed_types = {"image/jpeg", "image/png", "image/gif", "image/webp"}
        if payload.file_mime not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type. Allowed: {', '.join(allowed_types)}",
            )

        # Decode base64 file
        try:
            file_content = base64.b64decode(payload.file_base64)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid base64 encoding: {str(e)}")

        # Validate file size (10MB)
        max_size = 10 * 1024 * 1024  # 10MB
        if len(file_content) > max_size:
            raise HTTPException(
                status_code=413,
                detail=f"File size exceeds {max_size / 1024 / 1024:.0f}MB limit",
            )

        logger.info(f"📥 Processing doctor note: {payload.file_name} ({len(file_content)} bytes)")

        # Process doctor note
        service = get_doctor_note_service()
        result = await service.process_doctor_note(
            image_bytes=file_content,
            patient_name=payload.patient_name,
            pregnancy_month=payload.pregnancy_month,
            user_id=None,
            file_name=payload.file_name,
            db=db,
        )

        if result.get("status") == "failed":
            raise HTTPException(status_code=400, detail=result.get("error", "Processing failed"))

        # Commit transaction
        await db.commit()

        logger.info(f"✅ Successfully processed {payload.file_name}")
        return DoctorNoteResponse(**result)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error processing doctor note: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


# ──────────────────────────────────────────────────────────────────────
# Original multipart endpoint (kept for compatibility)
# ──────────────────────────────────────────────────────────────────────
@router.post("/upload-multipart", response_model=DoctorNoteResponse)
async def upload_doctor_note_multipart(
    file: UploadFile = File(...),
    patient_name: str = Form(default="रोगी"),
    pregnancy_month: int = Form(default=None),
    user_id: str = Form(default=None),
    db: AsyncSession = Depends(get_db),
):
    """
    Upload and process a doctor's handwritten note
    
    - Accepts image file (JPG, PNG, GIF, WebP)
    - Extracts handwritten text via OCR
    - Generates AI interpretation
    - Stores in database
    """
    try:
        # Validate file type
        allowed_types = {"image/jpeg", "image/png", "image/gif", "image/webp"}
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type. Allowed: {', '.join(allowed_types)}",
            )

        # Validate file size (10MB)
        file_size = file.size or 0
        max_size = 10 * 1024 * 1024  # 10MB
        if file_size > max_size:
            raise HTTPException(
                status_code=413,
                detail=f"File size exceeds {max_size / 1024 / 1024:.0f}MB limit",
            )

        # Read file content
        file_content = await file.read()

        # Process doctor note
        service = get_doctor_note_service()
        result = await service.process_doctor_note(
            image_bytes=file_content,
            patient_name=patient_name,
            pregnancy_month=pregnancy_month,
            user_id=user_id,
            file_name=file.filename or "doctor_note.jpg",
            db=db,
        )

        if result.get("status") == "failed":
            raise HTTPException(status_code=400, detail=result.get("error", "Processing failed"))

        # Commit transaction
        await db.commit()

        return DoctorNoteResponse(**result)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading doctor note: {str(e)}")
        await db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/notes/{user_id}")
async def get_user_doctor_notes(user_id: str, db: AsyncSession = Depends(get_db)):
    """Get all doctor notes for a user"""
    try:
        service = get_doctor_note_service()
        notes = await service.get_user_doctor_notes(user_id, db)
        return {"notes": notes}
    except Exception as e:
        logger.error(f"Error retrieving doctor notes: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/note/{note_id}")
async def get_doctor_note(note_id: str, db: AsyncSession = Depends(get_db)):
    """Get a specific doctor note"""
    try:
        service = get_doctor_note_service()
        note = await service.get_doctor_note(note_id, db)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        return note
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving doctor note: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/latest/{user_id}")
async def get_latest_doctor_note(user_id: str, db: AsyncSession = Depends(get_db)):
    """Get the latest doctor note for a user (used for chatbot context)"""
    try:
        service = get_doctor_note_service()
        note = await service.get_latest_doctor_note_for_user(user_id, db)
        if not note:
            return {"latest_note": None}
        return {"latest_note": note}
    except Exception as e:
        logger.error(f"Error retrieving latest doctor note: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
