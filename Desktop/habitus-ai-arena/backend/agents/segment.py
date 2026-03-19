"""
Segment Agent — Uses Replicate SAM for object segmentation.
"""
import replicate
import os
from backend.config import settings

os.environ["REPLICATE_API_TOKEN"] = settings.REPLICATE_API_TOKEN


async def segment_object(image_url: str, tap_x: float, tap_y: float) -> dict:
    """Run SAM segmentation on the render at the tapped coordinates."""
    try:
        output = replicate.run(
            "meta/sam-2-video:fe97b453a6455861e3bec01b3e7ca0de7a2a9c0b0b0e798c003e917e41c0a52b",
            input={
                "image": image_url,
                "point_coords": f"{int(tap_x * 1024)},{int(tap_y * 768)}",
                "point_labels": "1",
            }
        )
        if output:
            mask_url = str(output) if isinstance(output, str) else str(output[0]) if isinstance(output, list) else image_url
            return {"mask_url": mask_url, "object_label": "detected_object"}
    except Exception as e:
        print(f"SAM Segment error: {e}")

    # Fallback: use position heuristics
    regions = [
        {"label": "sofa", "x_range": (0, 0.5), "y_range": (0.4, 0.8)},
        {"label": "table", "x_range": (0.3, 0.7), "y_range": (0.5, 0.9)},
        {"label": "lamp", "x_range": (0, 0.2), "y_range": (0, 0.5)},
        {"label": "chair", "x_range": (0.6, 1.0), "y_range": (0.3, 0.7)},
        {"label": "rug", "x_range": (0.2, 0.8), "y_range": (0.7, 1.0)},
        {"label": "wall_art", "x_range": (0.3, 0.7), "y_range": (0, 0.3)},
    ]
    detected = "furniture"
    for region in regions:
        if (region["x_range"][0] <= tap_x <= region["x_range"][1] and
            region["y_range"][0] <= tap_y <= region["y_range"][1]):
            detected = region["label"]
            break

    return {"mask_url": image_url, "object_label": detected}
