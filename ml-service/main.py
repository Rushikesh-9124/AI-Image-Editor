"""
PRISMA ML Service
FastAPI application serving SDXL + ControlNet + IP-Adapter style transfer
"""

import os
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from loguru import logger

from configs.settings import settings
from routes.transform import router as transform_router
from routes.health import router as health_router
from models.pipeline_manager import PipelineManager

# Global pipeline manager
pipeline_manager: PipelineManager = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle."""
    global pipeline_manager

    logger.info("🚀 Initializing PRISMA ML Service...")
    logger.info(f"   Device: {settings.DEVICE}")
    logger.info(f"   Dtype:  {settings.TORCH_DTYPE}")
    logger.info(f"   Cache:  {settings.MODEL_CACHE_DIR}")

    # Create output directory
    Path(settings.OUTPUT_DIR).mkdir(parents=True, exist_ok=True)
    Path(settings.MODEL_CACHE_DIR).mkdir(parents=True, exist_ok=True)

    # Initialize pipeline manager (lazy loading — models load on first request)
    pipeline_manager = PipelineManager(settings)
    app.state.pipeline_manager = pipeline_manager

    logger.info("✅ ML Service ready")
    yield

    # Cleanup
    logger.info("🔴 Shutting down ML Service...")
    if pipeline_manager:
        pipeline_manager.cleanup()


app = FastAPI(
    title="PRISMA ML Service",
    description="High-end AI Image Style Transfer — SDXL + ControlNet + IP-Adapter",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request timing middleware
@app.middleware("http")
async def add_timing_header(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    elapsed = time.time() - start
    response.headers["X-Processing-Time"] = f"{elapsed:.3f}s"
    return response


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc)},
    )


# Include routers
app.include_router(health_router, prefix="/health", tags=["Health"])
app.include_router(transform_router, tags=["Transform"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=False,
        workers=1,
        log_level=settings.LOG_LEVEL.lower(),
    )
