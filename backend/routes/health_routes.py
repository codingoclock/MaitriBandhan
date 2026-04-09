"""
Health Check Route
"""
from fastapi import APIRouter
from datetime import datetime

from ..models.schemas import HealthCheckResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint"""
    return HealthCheckResponse(
        status="ok",
        timestamp=datetime.utcnow().isoformat(),
        message="MaitriBandhan FastAPI Backend is running",
    )


@router.get("/", response_model=HealthCheckResponse)
async def root():
    """Root endpoint"""
    return HealthCheckResponse(
        status="ok",
        timestamp=datetime.utcnow().isoformat(),
        message="MaitriBandhan FastAPI Backend v1",
    )
