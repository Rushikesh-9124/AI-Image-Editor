"""Health and status endpoints."""

import psutil
import torch
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

router = APIRouter()


@router.get("/")
async def health_check(request: Request):
    pm = getattr(request.app.state, "pipeline_manager", None)

    gpu_info = {}
    if torch.cuda.is_available():
        for i in range(torch.cuda.device_count()):
            props = torch.cuda.get_device_properties(i)
            allocated = torch.cuda.memory_allocated(i)
            reserved = torch.cuda.memory_reserved(i)
            total = props.total_memory
            gpu_info[f"gpu_{i}"] = {
                "name": props.name,
                "total_mb": total // (1024 ** 2),
                "allocated_mb": allocated // (1024 ** 2),
                "reserved_mb": reserved // (1024 ** 2),
                "free_mb": (total - reserved) // (1024 ** 2),
            }

    pipelines_loaded = {}
    if pm:
        pipelines_loaded = {
            "ip_adapter": pm._ip_adapter_pipe is not None,
            "controlnet_canny": pm._controlnet_canny_pipe is not None,
            "controlnet_depth": pm._controlnet_depth_pipe is not None,
            "refiner": pm._refiner_pipe is not None,
        }

    return {
        "status": "healthy",
        "device": str(pm.device) if pm else "unknown",
        "dtype": str(pm.dtype) if pm else "unknown",
        "cuda_available": torch.cuda.is_available(),
        "gpu_info": gpu_info,
        "pipelines_loaded": pipelines_loaded,
        "system": {
            "cpu_percent": psutil.cpu_percent(),
            "ram_used_gb": round(psutil.virtual_memory().used / (1024 ** 3), 2),
            "ram_total_gb": round(psutil.virtual_memory().total / (1024 ** 3), 2),
        },
    }
