import httpx
import json
import os
import uuid
from pathlib import Path
from backend.config import settings

# Hugging Face Free Inference API for 3D generation
# Models like stabilityai/stable-fast-3d or TencentARC/Hunyuan3D-1
HF_3D_MODEL_URL = "https://router.huggingface.co/hf/models/stabilityai/stable-fast-3d"

async def generate_3d_model(image_url: str) -> dict:
    """
    Generate a 3D model (.glb) from a 2D image for free using Hugging Face.
    
    Args:
        image_url: URL to the 2D image (from our Render Agent)
        
    Returns:
        A dictionary containing the URL to the generated .glb file.
    """
    print(f"[AR Agent] Generating 3D model from image: {image_url}")
    
    try:
        # 1. Download the image first
        async with httpx.AsyncClient() as client:
            img_resp = await client.get(image_url)
            img_resp.raise_for_status()
            image_data = img_resp.content

        # 2. Call Hugging Face Inference API
        headers = {"Authorization": f"Bearer {settings.HUGGINGFACE_API_KEY}"}
        
        # Note: If no API key, some HF models might still allow limited free calls
        # We can also attempt without headers or with a public token if available
        
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                HF_3D_MODEL_URL,
                headers=headers,
                data=image_data,
                timeout=120.0
            )
            
            if resp.status_code != 200:
                print(f"[AR Agent] HF Error ({resp.status_code}): {resp.text}")
                return {"error": "Failed to generate 3D model", "details": resp.text}

            # 3. Save the .glb file to our public models folder
            output_filename = f"model_{uuid.uuid4().hex[:8]}.glb"
            project_root = Path(__file__).resolve().parent.parent.parent
            output_dir = project_root / "public" / "models"
            output_dir.mkdir(parents=True, exist_ok=True)
            
            file_path = output_dir / output_filename
            with open(file_path, "wb") as f:
                f.write(resp.content)
                
            print(f"[AR Agent] 3D model saved to {file_path}")
            
            return {
                "model_url": f"/models/{output_filename}",
                "success": True
            }

    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        print(f"[AR Agent] Unexpected error: {error_msg}")
        return {"error": str(e), "details": error_msg, "success": False}
