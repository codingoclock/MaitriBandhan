from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List


class DoctorNoteRequest(BaseModel):
    """Request model for doctor note upload"""
    patient_name: Optional[str] = Field(default="रोगी")
    pregnancy_month: Optional[int] = Field(default=None)
    user_id: Optional[str] = Field(default=None)


class DoctorNoteSummary(BaseModel):
    """AI-generated summary from extracted text"""
    summary: str
    key_points: List[str]
    warnings: List[str]
    instructions: List[str]
    conditions: List[str]


class DoctorNoteData(BaseModel):
    """Stored doctor note data"""
    user_id: Optional[str] = None
    patient_name: str
    pregnancy_month: Optional[int] = None
    raw_extracted_text: str
    ai_summary: DoctorNoteSummary
    file_name: str
    uploaded_at: datetime
    image_url: Optional[str] = None


class DoctorNoteResponse(BaseModel):
    """Response model for doctor note processing"""
    extracted_text: str
    summary: str
    key_points: List[str]
    warnings: List[str]
    instructions: List[str]
    conditions: List[str]
    file_name: str
    uploaded_at: str


class ChatbotContextRequest(BaseModel):
    """Request model for chatbot with doctor note context"""
    user_id: str
    message: str
    include_doctor_note: bool = True


class MonthlyGuidanceRequest(BaseModel):
    """Request for monthly guidance with medical context"""
    user_id: str
    pregnancy_month: int
    use_doctor_notes: bool = True


class HealthCheckResponse(BaseModel):
    """Health check response"""
    status: str
    timestamp: str
    message: str


class HealthcareCenterBase(BaseModel):
    """Base model for healthcare center"""
    name: str
    type: str  # Government Hospital, Private Hospital, Private Clinic, NGO
    city: str
    state: str
    address: str
    lat: float
    lng: float
    contact: Optional[str] = None
    specialization: Optional[str] = None
    isFree: bool = False
    hasEmergency: bool = False
    rating: Optional[float] = None


class HealthcareCenterResponse(HealthcareCenterBase):
    """Response model for healthcare center"""
    id: str
    distance: Optional[float] = None  # Will be calculated on frontend


class HealthcareCenterList(BaseModel):
    """Response model for list of healthcare centers"""
    centers: List[HealthcareCenterResponse]
    total: int
    city: Optional[str] = None
    state: Optional[str] = None
    filters_applied: Optional[dict] = None
