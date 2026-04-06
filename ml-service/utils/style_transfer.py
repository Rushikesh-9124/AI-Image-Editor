"""
StyleTransferEngine
-------------------
Core inference engine. Dispatches each style to the correct
SDXL pipeline variant (IP-Adapter or ControlNet-Canny/Depth)
and optionally refines the output with the SDXL refiner.
"""

import gc
import time
import torch
import numpy as np
from io import BytesIO
from PIL import Image
from loguru import logger

from models.pipeline_manager import PipelineManager
from models.style_registry import StyleDefinition, get_style
from utils.image_processing import (
    prepare_image_for_pipeline,
    extract_canny_edges,
    extract_depth_map,
    postprocess_output,
)


class StyleTransferEngine:
    """Wraps PipelineManager and executes style transfer inference."""

    def __init__(self, pipeline_manager: PipelineManager):
        self.pm = pipeline_manager
        self.settings = pipeline_manager.settings

    # ------------------------------------------------------------------ #
    # Public API                                                           #
    # ------------------------------------------------------------------ #

    def transform(
        self,
        image: Image.Image,
        style_id: str,
        strength: float | None = None,
        guidance_scale: float | None = None,
        num_inference_steps: int | None = None,
        seed: int | None = None,
    ) -> tuple[Image.Image, dict]:
        """
        Run style transfer on `image` using the specified style.

        Returns:
            (result_image, metadata_dict)
        """
        style = get_style(style_id)
        if style is None:
            raise ValueError(f"Unknown style: '{style_id}'. Available: {list}")

        # Merge defaults with caller overrides
        strength = strength if strength is not None else style.default_strength
        guidance_scale = guidance_scale if guidance_scale is not None else style.default_guidance
        num_inference_steps = num_inference_steps if num_inference_steps is not None else style.default_steps

        original_size = image.size
        target_size = self.settings.DEFAULT_OUTPUT_SIZE

        # Prepare input image
        prepared = prepare_image_for_pipeline(image, target_size=target_size, max_size=self.settings.MAX_IMAGE_SIZE)

        logger.info(
            f"Transforming | style={style_id} | model={style.model_type} "
            f"| steps={num_inference_steps} | strength={strength:.2f} | guidance={guidance_scale}"
        )

        t0 = time.time()

        # Route to correct pipeline
        if style.model_type == "ip_adapter":
            result = self._run_ip_adapter(prepared, style, strength, guidance_scale, num_inference_steps, seed)
        elif style.model_type == "controlnet_canny":
            result = self._run_controlnet_canny(prepared, style, strength, guidance_scale, num_inference_steps, seed)
        elif style.model_type == "controlnet_depth":
            result = self._run_controlnet_depth(prepared, style, strength, guidance_scale, num_inference_steps, seed)
        else:
            raise ValueError(f"Unknown model type: {style.model_type}")

        # Optional SDXL Refiner pass
        if style.use_refiner:
            result = self._run_refiner(result, style, seed)

        elapsed = time.time() - t0
        logger.info(f"Transform complete in {elapsed:.2f}s")

        # Resize back to original
        result = postprocess_output(result, original_size)

        metadata = {
            "style_id": style_id,
            "model_type": style.model_type,
            "model": f"sdxl-{style.model_type}",
            "width": result.width,
            "height": result.height,
            "processing_time_ms": int(elapsed * 1000),
            "steps": num_inference_steps,
            "strength": strength,
            "guidance_scale": guidance_scale,
            "seed": seed,
        }

        return result, metadata

    # ------------------------------------------------------------------ #
    # IP-Adapter inference                                                 #
    # ------------------------------------------------------------------ #

    def _run_ip_adapter(
        self,
        image: Image.Image,
        style: StyleDefinition,
        strength: float,
        guidance_scale: float,
        steps: int,
        seed: int | None,
    ) -> Image.Image:
        pipe = self.pm.get_ip_adapter_pipeline()
        pipe.set_ip_adapter_scale(style.ip_adapter_scale)

        generator = self._make_generator(seed)

        output = pipe(
            prompt=style.positive_prompt,
            negative_prompt=style.negative_prompt,
            image=image,
            ip_adapter_image=image,          # use original as style reference
            strength=strength,
            guidance_scale=guidance_scale,
            num_inference_steps=steps,
            generator=generator,
            output_type="pil",
        )

        self._clear_cuda_cache()
        return output.images[0]

    # ------------------------------------------------------------------ #
    # ControlNet-Canny inference                                           #
    # ------------------------------------------------------------------ #

    def _run_controlnet_canny(
        self,
        image: Image.Image,
        style: StyleDefinition,
        strength: float,
        guidance_scale: float,
        steps: int,
        seed: int | None,
    ) -> Image.Image:
        pipe = self.pm.get_controlnet_canny_pipeline()
        control_image = extract_canny_edges(image)
        generator = self._make_generator(seed)

        output = pipe(
            prompt=style.positive_prompt,
            negative_prompt=style.negative_prompt,
            image=image,
            control_image=control_image,
            strength=strength,
            guidance_scale=guidance_scale,
            num_inference_steps=steps,
            controlnet_conditioning_scale=style.controlnet_conditioning_scale,
            control_guidance_start=style.control_guidance_start,
            control_guidance_end=style.control_guidance_end,
            generator=generator,
            output_type="pil",
        )

        self._clear_cuda_cache()
        return output.images[0]

    # ------------------------------------------------------------------ #
    # ControlNet-Depth inference                                           #
    # ------------------------------------------------------------------ #

    def _run_controlnet_depth(
        self,
        image: Image.Image,
        style: StyleDefinition,
        strength: float,
        guidance_scale: float,
        steps: int,
        seed: int | None,
    ) -> Image.Image:
        pipe = self.pm.get_controlnet_depth_pipeline()
        control_image = extract_depth_map(image)
        generator = self._make_generator(seed)

        output = pipe(
            prompt=style.positive_prompt,
            negative_prompt=style.negative_prompt,
            image=image,
            control_image=control_image,
            strength=strength,
            guidance_scale=guidance_scale,
            num_inference_steps=steps,
            controlnet_conditioning_scale=style.controlnet_conditioning_scale,
            control_guidance_start=style.control_guidance_start,
            control_guidance_end=style.control_guidance_end,
            generator=generator,
            output_type="pil",
        )

        self._clear_cuda_cache()
        return output.images[0]

    # ------------------------------------------------------------------ #
    # SDXL Refiner pass                                                    #
    # ------------------------------------------------------------------ #

    def _run_refiner(
        self,
        image: Image.Image,
        style: StyleDefinition,
        seed: int | None,
    ) -> Image.Image:
        logger.debug("Running SDXL refiner pass...")
        refiner = self.pm.get_refiner_pipeline()
        generator = self._make_generator(seed)

        output = refiner(
            prompt=style.positive_prompt,
            negative_prompt=style.negative_prompt,
            image=image,
            strength=style.refiner_strength,
            guidance_scale=5.0,
            num_inference_steps=20,
            generator=generator,
            output_type="pil",
        )

        self._clear_cuda_cache()
        return output.images[0]

    # ------------------------------------------------------------------ #
    # Helpers                                                              #
    # ------------------------------------------------------------------ #

    def _make_generator(self, seed: int | None) -> torch.Generator | None:
        if seed is None:
            return None
        device = self.pm.device
        return torch.Generator(device=device).manual_seed(seed)

    def _clear_cuda_cache(self):
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        gc.collect()
