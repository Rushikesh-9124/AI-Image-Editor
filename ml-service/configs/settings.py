"""Application settings loaded from .env"""

from pydantic_settings import BaseSettings
from typing import Literal


class Settings(BaseSettings):
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 1
    LOG_LEVEL: str = "INFO"

    # Device
    DEVICE: str = "cuda"

    # Model IDs
    SDXL_MODEL_ID: str = "stabilityai/stable-diffusion-xl-base-1.0"
    SDXL_REFINER_ID: str = "stabilityai/stable-diffusion-xl-refiner-1.0"
    VAE_MODEL_ID: str = "madebyollin/sdxl-vae-fp16-fix"

    CONTROLNET_CANNY_ID: str = "diffusers/controlnet-canny-sdxl-1.0"
    CONTROLNET_DEPTH_ID: str = "diffusers/controlnet-depth-sdxl-1.0"

    IP_ADAPTER_REPO: str = "h94/IP-Adapter"
    IP_ADAPTER_SUBFOLDER: str = "sdxl_models"
    IP_ADAPTER_WEIGHT_NAME: str = "ip-adapter_sdxl.bin"

    # Precision
    TORCH_DTYPE: Literal["fp16", "bf16", "fp32"] = "fp16"

    # Memory
    ENABLE_XFORMERS: bool = True
    ENABLE_CPU_OFFLOAD: bool = False
    ENABLE_SEQUENTIAL_CPU_OFFLOAD: bool = False

    # Paths
    MODEL_CACHE_DIR: str = "./model_cache"
    OUTPUT_DIR: str = "./outputs"
    MAX_IMAGE_SIZE: int = 1536
    DEFAULT_OUTPUT_SIZE: int = 1024

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
