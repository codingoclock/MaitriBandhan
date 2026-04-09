"""
MaitriBandhan FastAPI Backend
Main application entry point
"""
import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# from starlette.middleware.gzip import GZIPMiddleware  # TODO: Fix import in newer version
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Import routes and database
from .database.db import init_db, close_db
from .routes import doctor_note_routes, chatbot_routes, health_routes, guidance_routes, healthcare_routes


# Lifespan events
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown events"""
    # Startup
    logger.info("Starting MaitriBandhan FastAPI Backend...")
    try:
        await init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {str(e)}")
    
    yield
    
    # Shutdown
    logger.info("Shutting down...")
    await close_db()


# Create FastAPI app
app = FastAPI(
    title="MaitriBandhan API",
    description="Backend for MaitriBandhan - Maternal Care Platform",
    version="1.0.0",
    lifespan=lifespan,
)

# Add CORS middleware
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add GZIP compression middleware
# app.add_middleware(GZIPMiddleware, minimum_size=1000)  # TODO: Fix import in newer version

# Include routers
app.include_router(health_routes.router)
app.include_router(doctor_note_routes.router)
app.include_router(chatbot_routes.router)
app.include_router(guidance_routes.router)
app.include_router(healthcare_routes.router)


@app.on_event("startup")
async def startup_event():
    """Startup event"""
    logger.info("FastAPI server started")
    logger.info(f"Allowed Origins: {origins}")


@app.on_event("shutdown")
async def shutdown_event():
    """Shutdown event"""
    logger.info("FastAPI server shutdown")


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Global error: {str(exc)}")
    return {
        "error": "Internal server error",
        "detail": str(exc) if os.getenv("DEBUG") == "true" else "An error occurred",
    }


if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("API_HOST", "127.0.0.1")
    port = int(os.getenv("API_PORT", "8000"))
    debug = os.getenv("DEBUG", "false").lower() == "true"
    
    uvicorn.run(
        app,
        host=host,
        port=port,
        reload=debug,
        log_level="info",
    )
