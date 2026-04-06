"""
Style registry — maps style IDs to full prompt engineering + model config.
Each style is carefully engineered for maximum visual quality.
"""

from dataclasses import dataclass, field
from typing import Optional, Literal


ModelType = Literal["ip_adapter", "controlnet_canny", "controlnet_depth", "combined"]


@dataclass
class StyleDefinition:
    id: str
    name: str
    model_type: ModelType

    # Prompt engineering
    positive_prompt: str
    negative_prompt: str

    # ControlNet settings (when applicable)
    controlnet_conditioning_scale: float = 0.6
    control_guidance_start: float = 0.0
    control_guidance_end: float = 0.9

    # IP-Adapter settings
    ip_adapter_scale: float = 0.6

    # Diffusion settings overrides
    default_steps: int = 30
    default_guidance: float = 7.5
    default_strength: float = 0.75

    # Post-processing
    use_refiner: bool = True
    refiner_strength: float = 0.3


STYLE_REGISTRY: dict[str, StyleDefinition] = {

    "ghibli": StyleDefinition(
        id="ghibli",
        name="Studio Ghibli",
        model_type="ip_adapter",
        positive_prompt=(
            "Studio Ghibli art style, Hayao Miyazaki, hand-painted animation, "
            "lush detailed backgrounds, soft watercolor palette, cel animation, "
            "whimsical nature, warm golden light, painterly brushstrokes, "
            "anime film still, 4k, highly detailed"
        ),
        negative_prompt=(
            "photorealistic, 3d render, ugly, blurry, low quality, "
            "dark, horror, realistic photography, CGI"
        ),
        ip_adapter_scale=0.65,
        default_guidance=8.0,
        default_strength=0.75,
        use_refiner=False,
    ),

    "pixar": StyleDefinition(
        id="pixar",
        name="Pixar 3D",
        model_type="ip_adapter",
        positive_prompt=(
            "Pixar 3D animation style, Disney Pixar movie, expressive characters, "
            "subsurface scattering skin, soft global illumination, cinematic lighting, "
            "vibrant colors, ultra-detailed textures, studio quality render, "
            "award winning animation, 8k resolution"
        ),
        negative_prompt=(
            "anime, 2D, flat, sketch, painting, ugly, blurry, "
            "low poly, pixelated, bad anatomy"
        ),
        ip_adapter_scale=0.70,
        default_guidance=8.5,
        default_strength=0.80,
        use_refiner=False,
    ),

    "anime": StyleDefinition(
        id="anime",
        name="Classic Anime",
        model_type="controlnet_canny",
        positive_prompt=(
            "classic anime style, bold ink outlines, vibrant flat colors, "
            "cel-shaded animation, Japanese animation, dynamic composition, "
            "expressive eyes, clean lineart, high quality anime art, "
            "2D animation, studio quality"
        ),
        negative_prompt=(
            "photorealistic, 3D render, ugly, blurry, western cartoon, "
            "low quality, bad anatomy, extra limbs"
        ),
        controlnet_conditioning_scale=0.65,
        ip_adapter_scale=0.55,
        default_guidance=7.5,
        default_strength=0.70,
    ),

    "cyberpunk": StyleDefinition(
        id="cyberpunk",
        name="Cyberpunk 2099",
        model_type="controlnet_depth",
        positive_prompt=(
            "cyberpunk 2099 art style, neon-lit dystopian cityscape, "
            "rain-slicked reflective streets, holographic advertisements, "
            "neon pink and cyan lighting, dark atmospheric fog, "
            "futuristic architecture, blade runner aesthetic, "
            "cinematic photography, 8k ultra detailed"
        ),
        negative_prompt=(
            "daylight, nature, pastoral, vintage, warm colors, "
            "low quality, blurry, oversaturated"
        ),
        controlnet_conditioning_scale=0.75,
        default_guidance=9.0,
        default_strength=0.85,
        use_refiner=False,
    ),

    "oil_painting": StyleDefinition(
        id="oil_painting",
        name="Renaissance Oil",
        model_type="ip_adapter",
        positive_prompt=(
            "oil painting masterpiece, Dutch Golden Age, Rembrandt style, "
            "rich impasto texture, dramatic chiaroscuro lighting, "
            "deep shadows and warm highlights, fine brushwork detail, "
            "canvas texture, museum quality artwork, 17th century painting"
        ),
        negative_prompt=(
            "digital art, anime, cartoon, modern, photograph, "
            "low quality, blurry, flat colors"
        ),
        ip_adapter_scale=0.60,
        default_guidance=8.0,
        default_strength=0.72,
        use_refiner=False,
    ),

    "watercolor": StyleDefinition(
        id="watercolor",
        name="Watercolor Dream",
        model_type="ip_adapter",
        positive_prompt=(
            "beautiful watercolor painting, translucent color washes, "
            "blooming pigment edges, wet-on-wet technique, paper texture visible, "
            "delicate brushwork, flowing colors, professional illustration, "
            "fine art watercolor, high detail"
        ),
        negative_prompt=(
            "oil painting, digital art, 3D render, photograph, "
            "harsh edges, dark, low quality, ugly"
        ),
        ip_adapter_scale=0.58,
        default_guidance=7.0,
        default_strength=0.68,
        use_refiner=False,
    ),

    "comic_book": StyleDefinition(
        id="comic_book",
        name="Marvel Comics",
        model_type="controlnet_canny",
        positive_prompt=(
            "Marvel Comics art style, dynamic superhero comic book illustration, "
            "bold ink outlines, halftone dot pattern, dramatic action pose, "
            "vibrant primary colors, Jack Kirby style, high contrast, "
            "professional comic art, detailed linework"
        ),
        negative_prompt=(
            "photorealistic, 3D, anime, soft, blurry, "
            "low quality, ugly, muted colors"
        ),
        controlnet_conditioning_scale=0.80,
        default_guidance=8.5,
        default_strength=0.78,
    ),

    "van_gogh": StyleDefinition(
        id="van_gogh",
        name="Van Gogh",
        model_type="ip_adapter",
        positive_prompt=(
            "Vincent van Gogh painting style, post-impressionist, "
            "swirling impasto brushstrokes, vivid complementary colors, "
            "thick textured paint, emotional expressiveness, "
            "Starry Night era style, heavy paint application, "
            "museum quality fine art"
        ),
        negative_prompt=(
            "photorealistic, smooth, digital art, anime, cartoon, "
            "flat, low quality, photo"
        ),
        ip_adapter_scale=0.70,
        default_guidance=8.5,
        default_strength=0.80,
        use_refiner=False,
    ),

    "ukiyo_e": StyleDefinition(
        id="ukiyo_e",
        name="Ukiyo-e",
        model_type="controlnet_canny",
        positive_prompt=(
            "ukiyo-e Japanese woodblock print, Hokusai style, "
            "flat bold colors, strong outlines, decorative patterns, "
            "traditional Japanese art, geometric composition, "
            "Edo period aesthetics, intricate detail, museum quality"
        ),
        negative_prompt=(
            "3D, photorealistic, western art, anime, digital, "
            "blurry, low quality, modern"
        ),
        controlnet_conditioning_scale=0.75,
        default_guidance=8.0,
        default_strength=0.82,
    ),

    "dreamcore": StyleDefinition(
        id="dreamcore",
        name="Dreamcore Surreal",
        model_type="controlnet_depth",
        positive_prompt=(
            "dreamcore aesthetic, surrealist liminal space, "
            "soft pastel haze, uncanny dreamlike atmosphere, "
            "floating objects, infinite corridors, vaporwave palette, "
            "hyperrealistic surrealism, Salvador Dali inspired, "
            "ethereal glow, cinematic mood"
        ),
        negative_prompt=(
            "ugly, harsh lighting, low quality, blurry, "
            "dark horror, realistic mundane"
        ),
        controlnet_conditioning_scale=0.60,
        default_guidance=8.5,
        default_strength=0.77,
        use_refiner=False,
    ),

    "low_poly": StyleDefinition(
        id="low_poly",
        name="Low Poly",
        model_type="controlnet_canny",
        positive_prompt=(
            "low poly geometric art, triangulated mesh surface, "
            "faceted polygonal illustration, clean geometric shapes, "
            "gradient color fills, modern digital art, "
            "isometric game art style, sharp edges, vector aesthetic"
        ),
        negative_prompt=(
            "photorealistic, organic, blurry, rounded, "
            "high poly, smooth, painterly"
        ),
        controlnet_conditioning_scale=0.85,
        default_guidance=7.5,
        default_strength=0.90,
        use_refiner=False,
    ),

    "pixel_art": StyleDefinition(
        id="pixel_art",
        name="Pixel Art",
        model_type="controlnet_canny",
        positive_prompt=(
            "retro pixel art style, 16-bit SNES era graphics, "
            "pixelated sprites, limited color palette, "
            "sharp pixel edges, classic video game aesthetic, "
            "isometric pixel art, game character sprite, "
            "high quality pixel illustration"
        ),
        negative_prompt=(
            "photorealistic, smooth, blurry, high resolution, "
            "3D render, anti-aliased, modern"
        ),
        controlnet_conditioning_scale=0.90,
        default_guidance=7.0,
        default_strength=0.88,
        use_refiner=False,
    ),
}


def get_style(style_id: str) -> Optional[StyleDefinition]:
    return STYLE_REGISTRY.get(style_id)


def list_styles() -> list[dict]:
    return [
        {"id": s.id, "name": s.name, "model_type": s.model_type}
        for s in STYLE_REGISTRY.values()
    ]
