"""
Vision Agent — Uses Groq (llama-4-scout) to analyze room images.
Extracts: objects, dimensions, spatial layout from a room photo.
"""
import json
import base64
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

VISION_PROMPT = """You are an expert interior design AI analyzing a room photo.
Return a JSON object with these exact keys:
{
  "objects": [{"label": "sofa", "confidence": 0.95, "bbox": [x, y, w, h]}, ...],
  "dimensions": {"width_cm": 400, "depth_cm": 350, "ceiling_cm": 270},
  "floor_polygon": [{"x": 0, "y": 0}, {"x": 400, "y": 0}, {"x": 400, "y": 350}, {"x": 0, "y": 350}],
  "room_type": "living_room",
  "lighting": "natural",
  "style_detected": "modern minimalist"
}
Estimate realistic dimensions from the photo. Detect ALL visible furniture items.
Return ONLY valid JSON, no markdown."""


async def analyze_room_image(image_bytes: bytes, filename: str = "room.jpg") -> dict:
    """Call Groq Vision to analyze a room image."""
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    ext = filename.rsplit(".", 1)[-1].lower()
    mime = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}.get(ext, "image/jpeg")

    try:
        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": VISION_PROMPT},
                        {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{b64}"}},
                    ],
                }
            ],
            temperature=0.1,
            max_completion_tokens=1024,
        )
        raw = response.choices[0].message.content.strip()
        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(raw)
    except Exception as e:
        print(f"Vision Agent error: {e}")
        # Fallback with reasonable defaults
        return {
            "objects": [{"label": "furniture", "confidence": 0.7, "bbox": [100, 100, 200, 150]}],
            "dimensions": {"width_cm": 400, "depth_cm": 350, "ceiling_cm": 270},
            "floor_polygon": [{"x": 0, "y": 0}, {"x": 400, "y": 0}, {"x": 400, "y": 350}, {"x": 0, "y": 350}],
            "room_type": "living_room",
            "lighting": "natural",
            "style_detected": "modern",
        }
