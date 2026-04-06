"""
PipelineManager
--------------
Manages lazy-loaded, cached diffusion pipelines:
  - SDXL IP-Adapter pipeline (for painterly/artistic styles)
  - SDXL ControlNet-Canny pipeline (for structural styles)
  - SDXL ControlNet-Depth pipeline (for spatial/scene styles)
  - SDXL Refiner (optional high-quality post-processing)
"""

import gc
import torch
from diffusers import (
    StableDiffusionXLImg2ImgPipeline,
    StableDiffusionXLControlNetImg2ImgPipeline,
    ControlNetModel,
    AutoencoderKL,
)
from diffusers.utils import load_image
from loguru import logger
from PIL import Image

from configs.settings import Settings


DTYPE_MAP = {
    "fp16": torch.float16,
    "bf16": torch.bfloat16,
    "fp32": torch.float32,
}


class PipelineManager:
    """
    Lazy-loading pipeline cache. Pipelines are loaded once on first use
    and reused for subsequent requests to minimise GPU memory churn.
    """

    def __init__(self, settings: Settings):
        self.settings = settings
        self.device = torch.device(settings.DEVICE if torch.cuda.is_available() else "cpu")
        self.dtype = DTYPE_MAP.get(settings.TORCH_DTYPE, torch.float16)
        self.cache_dir = settings.MODEL_CACHE_DIR

        # Pipeline slots
        self._ip_adapter_pipe = None
        self._controlnet_canny_pipe = None
        self._controlnet_depth_pipe = None
        self._refiner_pipe = None
        self._vae = None

        logger.info(f"PipelineManager initialized | device={self.device} | dtype={self.dtype}")

    # ------------------------------------------------------------------ #
    # VAE                                                                  #
    # ------------------------------------------------------------------ #

    def _get_vae(self) -> AutoencoderKL:
        if self._vae is None:
            logger.info("Loading SDXL VAE (fp16-fix)...")
            self._vae = AutoencoderKL.from_pretrained(
                self.settings.VAE_MODEL_ID,
                torch_dtype=self.dtype,
                cache_dir=self.cache_dir,
            ).to(self.device)
            logger.info("VAE loaded ✓")
        return self._vae

    # ------------------------------------------------------------------ #
    # IP-Adapter pipeline                                                  #
    # ------------------------------------------------------------------ #

    def get_ip_adapter_pipeline(self) -> StableDiffusionXLImg2ImgPipeline:
        if self._ip_adapter_pipe is None:
            logger.info("Loading SDXL IP-Adapter pipeline...")
            vae = self._get_vae()

            pipe = StableDiffusionXLImg2ImgPipeline.from_pretrained(
                self.settings.SDXL_MODEL_ID,
                vae=vae,
                torch_dtype=self.dtype,
                variant="fp16" if self.dtype == torch.float16 else None,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )

            # Load IP-Adapter weights
            pipe.load_ip_adapter(
                self.settings.IP_ADAPTER_REPO,
                subfolder=self.settings.IP_ADAPTER_SUBFOLDER,
                weight_name=self.settings.IP_ADAPTER_WEIGHT_NAME,
                cache_dir=self.cache_dir,
            )

            pipe = self._apply_optimizations(pipe)
            self._ip_adapter_pipe = pipe
            logger.info("IP-Adapter pipeline loaded ✓")

        return self._ip_adapter_pipe

    # ------------------------------------------------------------------ #
    # ControlNet-Canny pipeline                                            #
    # ------------------------------------------------------------------ #

    def get_controlnet_canny_pipeline(self) -> StableDiffusionXLControlNetImg2ImgPipeline:
        if self._controlnet_canny_pipe is None:
            logger.info("Loading ControlNet-Canny pipeline...")
            vae = self._get_vae()

            controlnet = ControlNetModel.from_pretrained(
                self.settings.CONTROLNET_CANNY_ID,
                torch_dtype=self.dtype,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )

            pipe = StableDiffusionXLControlNetImg2ImgPipeline.from_pretrained(
                self.settings.SDXL_MODEL_ID,
                controlnet=controlnet,
                vae=vae,
                torch_dtype=self.dtype,
                variant="fp16" if self.dtype == torch.float16 else None,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )

            pipe = self._apply_optimizations(pipe)
            self._controlnet_canny_pipe = pipe
            logger.info("ControlNet-Canny pipeline loaded ✓")

        return self._controlnet_canny_pipe

    # ------------------------------------------------------------------ #
    # ControlNet-Depth pipeline                                            #
    # ------------------------------------------------------------------ #

    def get_controlnet_depth_pipeline(self) -> StableDiffusionXLControlNetImg2ImgPipeline:
        if self._controlnet_depth_pipe is None:
            logger.info("Loading ControlNet-Depth pipeline...")
            vae = self._get_vae()

            controlnet = ControlNetModel.from_pretrained(
                self.settings.CONTROLNET_DEPTH_ID,
                torch_dtype=self.dtype,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )

            pipe = StableDiffusionXLControlNetImg2ImgPipeline.from_pretrained(
                self.settings.SDXL_MODEL_ID,
                controlnet=controlnet,
                vae=vae,
                torch_dtype=self.dtype,
                variant="fp16" if self.dtype == torch.float16 else None,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )

            pipe = self._apply_optimizations(pipe)
            self._controlnet_depth_pipe = pipe
            logger.info("ControlNet-Depth pipeline loaded ✓")

        return self._controlnet_depth_pipe

    # ------------------------------------------------------------------ #
    # SDXL Refiner                                                         #
    # ------------------------------------------------------------------ #

    def get_refiner_pipeline(self) -> StableDiffusionXLImg2ImgPipeline:
        if self._refiner_pipe is None:
            logger.info("Loading SDXL Refiner...")
            vae = self._get_vae()

            pipe = StableDiffusionXLImg2ImgPipeline.from_pretrained(
                self.settings.SDXL_REFINER_ID,
                vae=vae,
                torch_dtype=self.dtype,
                variant="fp16" if self.dtype == torch.float16 else None,
                use_safetensors=True,
                cache_dir=self.cache_dir,
            )
            pipe = self._apply_optimizations(pipe)
            self._refiner_pipe = pipe
            logger.info("SDXL Refiner loaded ✓")

        return self._refiner_pipe

    # ------------------------------------------------------------------ #
    # Optimizations                                                        #
    # ------------------------------------------------------------------ #

    def _apply_optimizations(self, pipe):
        """Apply memory and speed optimizations to a pipeline."""
        if self.settings.ENABLE_XFORMERS:
            try:
                pipe.enable_xformers_memory_efficient_attention()
                logger.debug("xFormers memory-efficient attention enabled")
            except Exception as e:
                logger.warning(f"xFormers not available: {e}")

        if self.settings.ENABLE_SEQUENTIAL_CPU_OFFLOAD:
            pipe.enable_sequential_cpu_offload()
        elif self.settings.ENABLE_CPU_OFFLOAD:
            pipe.enable_model_cpu_offload()
        else:
            pipe = pipe.to(self.device)

        pipe.enable_vae_slicing()
        pipe.enable_vae_tiling()
        pipe.vae = pipe.vae.to("cpu")

        return pipe

    # ------------------------------------------------------------------ #
    # Cleanup                                                              #
    # ------------------------------------------------------------------ #

    def cleanup(self):
        """Free all GPU memory."""
        for attr in ("_ip_adapter_pipe", "_controlnet_canny_pipe",
                     "_controlnet_depth_pipe", "_refiner_pipe", "_vae"):
            pipe = getattr(self, attr, None)
            if pipe is not None:
                del pipe
                setattr(self, attr, None)

        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        logger.info("GPU memory freed")
