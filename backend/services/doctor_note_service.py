"""
Doctor Note Service
Orchestrates OCR and AI interpretation to process doctor notes
"""
import uuid
import logging
from datetime import datetime
from typing import Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from .ocr_service import get_ocr_service
from .ai_service import get_ai_service
from ..database.models import DoctorNoteModel, UserProfileModel

logger = logging.getLogger(__name__)


class DoctorNoteService:
    """Service for processing and storing doctor notes"""

    def __init__(self):
        self.ocr_service = get_ocr_service()
        self.ai_service = get_ai_service()

    async def process_doctor_note(
        self,
        image_bytes: bytes,
        patient_name: str,
        pregnancy_month: Optional[int],
        user_id: Optional[str],
        file_name: str,
        db: AsyncSession,
    ) -> dict:
        """
        Complete pipeline for processing doctor note:
        1. Extract text via OCR
        2. Interpret via AI
        3. Store in database
        4. Update user profile
        
        Returns:
            dict with extracted_text, summary, key_points, warnings, etc.
        """
        try:
            # Step 1: Extract text from image
            logger.info(f"Extracting text from {file_name}...")
            extracted_text, ocr_confidence = await self.ocr_service.extract_handwritten_text(
                image_bytes
            )

            if not extracted_text:
                logger.warning("No text could be extracted from image")
                return {
                    "error": "कोई टेक्स्ट निकाला नहीं जा सका। कृपया स्पष्ट छवि अपलोड करें।",
                    "status": "failed",
                }

            # Step 2: AI interpretation
            logger.info("Interpreting extracted text with AI...")
            ai_output = await self.ai_service.interpret_doctor_note(
                extracted_text, patient_name, pregnancy_month
            )

            # Step 3: Store in database
            note_id = str(uuid.uuid4())
            doctor_note = DoctorNoteModel(
                id=note_id,
                user_id=user_id,
                patient_name=patient_name,
                pregnancy_month=pregnancy_month,
                raw_extracted_text=extracted_text,
                summary=ai_output.get("summary", ""),
                key_points=ai_output.get("key_points", []),
                warnings=ai_output.get("warnings", []),
                instructions=ai_output.get("instructions", []),
                conditions=ai_output.get("conditions", []),
                file_name=file_name,
                uploaded_at=datetime.utcnow(),
                processed_at=datetime.utcnow(),
                processing_status="completed",
                ocr_confidence=ocr_confidence,
                ai_model_used="gpt-4-turbo-preview",
            )

            db.add(doctor_note)

            # Step 4: Update user profile
            if user_id:
                await self._update_user_profile(user_id, note_id, ai_output, db)

            # Commit transaction
            await db.flush()

            logger.info(f"Successfully processed doctor note {note_id}")

            return {
                "note_id": note_id,
                "extracted_text": extracted_text,
                "summary": ai_output.get("summary", ""),
                "key_points": ai_output.get("key_points", []),
                "warnings": ai_output.get("warnings", []),
                "instructions": ai_output.get("instructions", []),
                "conditions": ai_output.get("conditions", []),
                "file_name": file_name,
                "uploaded_at": doctor_note.uploaded_at.isoformat(),
                "ocr_confidence": ocr_confidence,
                "status": "success",
            }

        except Exception as e:
            logger.error(f"Error processing doctor note: {str(e)}")
            return {
                "error": f"नोट प्रसंस्करण विफल: {str(e)}",
                "status": "failed",
            }

    async def _update_user_profile(
        self, user_id: str, note_id: str, ai_output: dict, db: AsyncSession
    ):
        """Update user profile with doctor note information"""
        try:
            # Check if user profile exists
            stmt = select(UserProfileModel).where(UserProfileModel.user_id == user_id)
            result = await db.execute(stmt)
            user_profile = result.scalar()

            if not user_profile:
                # Create new profile
                user_profile = UserProfileModel(
                    id=str(uuid.uuid4()),
                    user_id=user_id,
                    name="गर्भवती माँ",  # Default name
                )
                db.add(user_profile)

            # Update profile
            user_profile.latest_doctor_note_id = note_id
            user_profile.has_doctor_note = True
            user_profile.detected_conditions = ai_output.get("conditions", [])
            user_profile.medical_alerts = ai_output.get("warnings", [])
            user_profile.updated_at = datetime.utcnow()

            logger.info(f"Updated user profile {user_id}")

        except Exception as e:
            logger.warning(f"Failed to update user profile: {str(e)}")
            # Don't fail the whole process just because profile update failed

    async def get_doctor_note(self, note_id: str, db: AsyncSession) -> Optional[dict]:
        """Retrieve a stored doctor note"""
        try:
            stmt = select(DoctorNoteModel).where(DoctorNoteModel.id == note_id)
            result = await db.execute(stmt)
            note = result.scalar()

            if not note:
                return None

            return {
                "id": note.id,
                "user_id": note.user_id,
                "patient_name": note.patient_name,
                "extracted_text": note.raw_extracted_text,
                "summary": note.summary,
                "key_points": note.key_points,
                "warnings": note.warnings,
                "instructions": note.instructions,
                "conditions": note.conditions,
                "file_name": note.file_name,
                "uploaded_at": note.uploaded_at.isoformat(),
                "ocr_confidence": note.ocr_confidence,
            }

        except Exception as e:
            logger.error(f"Error retrieving doctor note: {str(e)}")
            return None

    async def get_user_doctor_notes(self, user_id: str, db: AsyncSession) -> list:
        """Get all doctor notes for a user"""
        try:
            stmt = select(DoctorNoteModel).where(DoctorNoteModel.user_id == user_id)
            result = await db.execute(stmt)
            notes = result.scalars().all()

            return [
                {
                    "id": note.id,
                    "patient_name": note.patient_name,
                    "pregnancy_month": note.pregnancy_month,
                    "summary": note.summary,
                    "conditions": note.conditions,
                    "uploaded_at": note.uploaded_at.isoformat(),
                }
                for note in notes
            ]

        except Exception as e:
            logger.error(f"Error retrieving user doctor notes: {str(e)}")
            return []

    async def get_latest_doctor_note_for_user(self, user_id: str, db: AsyncSession) -> Optional[dict]:
        """Get the latest doctor note for a user (used for chatbot context)"""
        try:
            stmt = (
                select(DoctorNoteModel)
                .where(DoctorNoteModel.user_id == user_id)
                .order_by(DoctorNoteModel.uploaded_at.desc())
                .limit(1)
            )
            result = await db.execute(stmt)
            note = result.scalar()

            if not note:
                return None

            return {
                "extracted_text": note.raw_extracted_text,
                "summary": note.summary,
                "instructions": note.instructions,
                "warnings": note.warnings,
                "conditions": note.conditions,
                "uploaded_at": note.uploaded_at.isoformat(),
            }

        except Exception as e:
            logger.error(f"Error retrieving latest doctor note: {str(e)}")
            return None


# Singleton instance
_doctor_note_service: Optional[DoctorNoteService] = None


def get_doctor_note_service() -> DoctorNoteService:
    """Get doctor note service instance"""
    global _doctor_note_service
    if _doctor_note_service is None:
        _doctor_note_service = DoctorNoteService()
    return _doctor_note_service
