"""
Image preprocessing utilities for ControlNet and IP-Adapter inputs.
"""

import numpy as np
import cv2
from PIL import Image, ImageFilter
from controlnet_aux import CannyDetector, MidasDetector
from loguru import logger


# Lazy-loaded preprocessors
_canny_detector = None
_depth_detector = None


def _get_canny_detector() -> CannyDetector:
    global _canny_detector
    if _canny_detector is None:
        _canny_detector = CannyDetector()
        logger.info("Canny detector loaded")
    return _canny_detector


def _get_depth_detector() -> MidasDetector:
    global _depth_detector
    if _depth_detector is None:
        _depth_detector = MidasDetector.from_pretrained("lllyasviel/Annotators")
        logger.info("MiDaS depth detector loaded")
    return _depth_detector


def resize_image(image: Image.Image, max_size: int = 1024, target_size: int = 1024) -> Image.Image:
    """
    Resize image to target_size (square) while preserving aspect ratio with padding.
    Uses LANCZOS resampling for high quality.
    """
    w, h = image.size

    # Scale down if too large
    if max(w, h) > max_size:
        scale = max_size / max(w, h)
        w, h = int(w * scale), int(h * scale)
        image = image.resize((w, h), Image.LANCZOS)

    # Create square canvas and center the image
    canvas = Image.new("RGB", (target_size, target_size), (127, 127, 127))
    x_off = (target_size - w) // 2
    y_off = (target_size - h) // 2
    canvas.paste(image, (x_off, y_off))
    return canvas


def extract_canny_edges(image: Image.Image, low_threshold: int = 100, high_threshold: int = 200) -> Image.Image:
    """
    Extract Canny edges for ControlNet-Canny conditioning.
    Returns a PIL image of detected edges.
    """
    try:
        detector = _get_canny_detector()
        control_image = detector(image, low_threshold=low_threshold, high_threshold=high_threshold)
        return control_image
    except Exception as e:
        logger.warning(f"Canny detector failed, falling back to OpenCV: {e}")
        # Fallback: OpenCV canny
        img_np = np.array(image.convert("RGB"))
        gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
        edges = cv2.Canny(gray, low_threshold, high_threshold)
        edges_rgb = cv2.cvtColor(edges, cv2.COLOR_GRAY2RGB)
        return Image.fromarray(edges_rgb)


def extract_depth_map(image: Image.Image) -> Image.Image:
    """
    Extract depth map using MiDaS for ControlNet-Depth conditioning.
    Returns a PIL image of the estimated depth.
    """
    try:
        detector = _get_depth_detector()
        control_image = detector(image)
        return control_image
    except Exception as e:
        logger.warning(f"Depth detector failed, using gradient fallback: {e}")
        # Fallback: simple gaussian blur approximation
        gray = image.convert("L")
        blurred = gray.filter(ImageFilter.GaussianBlur(radius=10))
        return blurred.convert("RGB")


def prepare_image_for_pipeline(
    image: Image.Image,
    target_size: int = 1024,
    max_size: int = 1536,
) -> Image.Image:
    """Resize and normalize image for pipeline input."""
    image = image.convert("RGB")
    image = resize_image(image, max_size=max_size, target_size=target_size)
    return image


def postprocess_output(image: Image.Image, original_size: tuple[int, int]) -> Image.Image:
    """
    Optional: Resize output back to original dimensions.
    Applies slight unsharp mask for crispness.
    """
    image = image.resize(original_size, Image.LANCZOS)
    # Subtle sharpening
    image = image.filter(ImageFilter.UnsharpMask(radius=1.0, percent=120, threshold=3))
    return image
