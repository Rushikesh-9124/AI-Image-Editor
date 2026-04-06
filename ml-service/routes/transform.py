"""
/transform endpoint
Accepts a multipart form upload (image + style params),
runs the style transfer, and returns the result as PNG bytes.
"""

import io
import random
from fastapi import APIRouter, Request, File, Form, UploadFile, HTTPException
from fastapi.responses import Response, JSONResponse
from PIL import Image
from loguru import logger

from models.style_registry import get_style, list_styles
from utils.style_transfer import StyleTransferEngine


router = APIRouter()


@router.post("/transform")
async def transform_image(
    request: Request,
    image: UploadFile = File(..., description="Source image (JPEG/PNG/WebP)"),
    style_id: str = Form(..., description="Style ID from the registry"),
    strength: float = Form(0.75, ge=0.1, le=1.0),
    guidance_scale: float = Form(7.5, ge=1.0, le=20.0),
    num_inference_steps: int = Form(30, ge=10, le=50),
    seed: int = Form(None),
):
    """
    Apply AI style transfer to an uploaded image.

    - **image**: Source image file
    - **style_id**: One of the 12 supported style IDs
    - **strength**: How strongly to apply the style (0.1–1.0)
    - **guidance_scale**: Prompt adherence (1.0–20.0)
    - **num_inference_steps**: Diffusion steps (10–50)
    - **seed**: Optional reproducibility seed
    """

    # Validate style
    style = get_style(style_id)
    if style is None:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown style '{style_id}'. Available: {[s['id'] for s in list_styles()]}",
        )

    # Validate image content type
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="File must be an image (JPEG, PNG, WebP)")

    # Load image
    try:
        raw = await image.read()
        pil_image = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read image: {e}")

    # Random seed if not provided
    if seed is None:
        seed = random.randint(0, 2**31 - 1)

    logger.info(
        f"Transform request | style={style_id} | size={pil_image.size} "
        f"| steps={num_inference_steps} | strength={strength} | seed={seed}"
    )

    # Get engine from app state
    pipeline_manager = request.app.state.pipeline_manager
    engine = StyleTransferEngine(pipeline_manager)

    try:
        result_image, metadata = engine.transform(
            image=pil_image,
            style_id=style_id,
            strength=strength,
            guidance_scale=guidance_scale,
            num_inference_steps=num_inference_steps,
            seed=seed,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        # CUDA OOM or similar
        if "out of memory" in str(e).lower():
            raise HTTPException(
                status_code=503,
                detail="GPU out of memory. Try reducing inference steps or image size.",
            )
        raise HTTPException(status_code=500, detail=f"Inference error: {e}")

    # Encode result as PNG bytes
    buffer = io.BytesIO()
    result_image.save(buffer, format="PNG", optimize=False)
    png_bytes = buffer.getvalue()

    logger.info(f"Transform success | style={style_id} | output_size={result_image.size} | {len(png_bytes)//1024}KB")

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={
            "X-Model-Used": f"sdxl-{style.model_type}",
            "X-Style-ID": style_id,
            "X-Seed": str(seed),
            "X-Processing-Steps": str(num_inference_steps),
            "Content-Disposition": f'attachment; filename="prisma_{style_id}.png"',
        },
    )


@router.get("/styles")
async def get_styles():
    """List all available style IDs and names."""
    return {"styles": list_styles()}
