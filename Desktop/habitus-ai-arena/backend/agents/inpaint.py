"""
Inpaint Agent — Uses Replicate SDXL Inpainting for object editing.
"""
import replicate
import os
from backend.config import settings

os.environ["REPLICATE_API_TOKEN"] = settings.REPLICATE_API_TOKEN


async def inpaint_edit(render_url: str, mask_url: str, command: str, operation: str = "replace") -> dict:
    """Edit a rendered room image using SDXL inpainting."""
    # Build prompt from command and operation
    prompts = {
        "remove": f"Empty space, clean floor, clean wall, no furniture, photorealistic interior, {command}",
        "replace": f"Interior design, {command}, high quality furniture, photorealistic, magazine style",
        "recolor": f"Same furniture but {command}, photorealistic interior design, high quality",
        "reposition": f"Interior room with furniture, {command}, photorealistic, architectural digest",
    }
    prompt = prompts.get(operation, prompts["replace"])

    try:
        output = replicate.run(
            "stability-ai/sdxl:7762fd07cf82c948538e41f63f77d685e02b063e37e496e96eefd46c929f9bdc",
            input={
                "prompt": prompt,
                "negative_prompt": "ugly, deformed, noisy, blurry, distorted, low quality, cartoon",
                "image": render_url,
                "width": 1024,
                "height": 768,
                "prompt_strength": 0.7,
                "num_inference_steps": 25,
                "guidance_scale": 7.5,
            }
        )
        if output and len(output) > 0:
            return {"edited_render_url": str(output[0])}
    except Exception as e:
        print(f"Inpaint Agent error: {e}")

    # Fallback
    return {"edited_render_url": render_url}
