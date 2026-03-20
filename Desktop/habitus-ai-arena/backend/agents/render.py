"""
Render Agent — Uses Replicate SDXL for room rendering and image generation.
"""
import replicate
import os
from backend.config import settings

os.environ["REPLICATE_API_TOKEN"] = settings.REPLICATE_API_TOKEN


import urllib.parse
import uuid
import httpx
from pathlib import Path
import os

HF_MODEL_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0"

async def generate_render(style_result: dict, room_analysis: dict, layout: dict = None) -> dict:
    """Generate a room render using free Hugging Face API (Primary) or Pollinations (Fallback)."""
    style = style_result.get("style_cluster", "modern minimalist")
    colors = style_result.get("color_palette", ["neutral", "warm"])
    materials = style_result.get("material_preferences", ["wood", "fabric"])
    room_type = room_analysis.get("room_type", "living room")
    
    prompt = (
        f"Interior design photograph, {style} {room_type}, "
        f"{', '.join(materials[:2])} furniture, "
        f"palette {', '.join(colors[:3]) if isinstance(colors[0], str) else 'neutral'}, "
        f"high-end furniture, magazine quality, 8k, photorealistic"
    )
    
    # Try Hugging Face First
    try:
        print(f"[Render Agent] Attempting Hugging Face generation...")
        headers = {}
        from backend.config import settings
        token = settings.HUGGINGFACE_API_KEY or os.getenv("HF_TOKEN")
        if token:
            headers["Authorization"] = f"Bearer {token}"
            
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                HF_MODEL_URL,
                headers=headers,
                json={"inputs": prompt},
                timeout=120.0
            )
            
            if resp.status_code == 200:
                output_filename = f"render_{uuid.uuid4().hex[:8]}.png"
                project_root = Path(__file__).resolve().parent.parent.parent
                output_dir = project_root / "public" / "renders"
                output_dir.mkdir(parents=True, exist_ok=True)
                file_path = output_dir / output_filename
                
                with open(file_path, "wb") as f:
                    f.write(resp.content)
                
                return {
                    "render_url": f"/renders/{output_filename}",
                    "panorama_url": f"/renders/{output_filename}",
                    "prompt_used": prompt,
                }
            elif resp.status_code in [429, 503]:
                print(f"[Render Agent] HF is busy/overloaded ({resp.status_code}). Falling back...")
            else:
                print(f"[Render Agent] HF returned {resp.status_code}: {resp.text}. Falling back...")
    except Exception as e:
        print(f"[Render Agent] HF Exception: {e}. Falling back...")

    try:
        output_filename = f"render_p_{uuid.uuid4().hex[:8]}.png"
        project_root = Path(__file__).resolve().parent.parent.parent
        output_dir = project_root / "public" / "renders"
        output_dir.mkdir(parents=True, exist_ok=True)
        file_path = output_dir / output_filename

        print(f"[Render Agent] Downloading from Pollinations fallback...")
        async with httpx.AsyncClient() as client:
            resp = await client.get(render_url, timeout=60.0)
            resp.raise_for_status()
            with open(file_path, "wb") as f:
                f.write(resp.content)
        
        return {
            "render_url": f"/renders/{output_filename}",
            "panorama_url": f"/renders/{output_filename}",
            "prompt_used": prompt,
        }
    except Exception as e:
        print(f"[Render Agent] Pollinations fallback error: {e}")
        return {
            "render_url": render_url,
            "panorama_url": render_url,
            "prompt_used": prompt,
        }

