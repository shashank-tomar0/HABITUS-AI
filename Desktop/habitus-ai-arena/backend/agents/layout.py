"""
Layout Agent — Uses Groq to generate furniture placement layouts.
"""
import json
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

# Mock product catalog (in production, this comes from Supabase/vector DB)
PRODUCT_CATALOG = [
    {"id": "prod-1", "name": "Velvet Sofa", "description": "3-seater modern velvet sofa", "price": 24500, "imageUrl": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75", "category": "sofa", "dimensions": {"width": 220, "depth": 90, "height": 85}},
    {"id": "prod-2", "name": "Oak Coffee Table", "description": "Solid oak coffee table", "price": 8900, "imageUrl": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=75", "category": "table", "dimensions": {"width": 120, "depth": 60, "height": 45}},
    {"id": "prod-3", "name": "Floor Lamp", "description": "Minimalist arc floor lamp", "price": 4200, "imageUrl": "https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&q=75", "category": "lighting", "dimensions": {"width": 40, "depth": 40, "height": 180}},
    {"id": "prod-4", "name": "Accent Chair", "description": "Mid-century accent chair", "price": 12800, "imageUrl": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=75", "category": "chair", "dimensions": {"width": 75, "depth": 80, "height": 85}},
    {"id": "prod-5", "name": "Bookshelf", "description": "Industrial open bookshelf", "price": 7600, "imageUrl": "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400&q=75", "category": "storage", "dimensions": {"width": 80, "depth": 35, "height": 200}},
    {"id": "prod-6", "name": "Area Rug", "description": "Hand-woven geometric rug", "price": 5400, "imageUrl": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=400&q=75", "category": "decor", "dimensions": {"width": 200, "depth": 300, "height": 2}},
    {"id": "prod-7", "name": "Wall Art Set", "description": "Set of 3 abstract framed prints", "price": 3200, "imageUrl": "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400&q=75", "category": "decor", "dimensions": {"width": 45, "depth": 3, "height": 60}},
    {"id": "prod-8", "name": "Side Table", "description": "Marble top side table", "price": 6100, "imageUrl": "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&q=75", "category": "table", "dimensions": {"width": 50, "depth": 50, "height": 55}},
]


async def generate_layouts(room_analysis: dict, style_result: dict) -> dict:
    """Generate 3 furniture layout options using Groq."""
    room_dims = room_analysis.get("dimensions", {"width_cm": 400, "depth_cm": 350})

    prompt = f"""You are a furniture layout AI. Given a room and style, generate 3 layout options.

Room dimensions: {json.dumps(room_dims)}
Detected objects: {json.dumps(room_analysis.get('objects', []))}
Style: {json.dumps(style_result)}

Available products: {json.dumps([{{"id": p["id"], "name": p["name"], "width": p["dimensions"]["width"], "depth": p["dimensions"]["depth"]}} for p in PRODUCT_CATALOG])}

Return JSON:
{{
  "layouts": [
    {{"items": [{{"id": "prod-1", "x": 50, "y": 100, "rotation": 0}}, ...]}},
    {{"items": [{{"id": "prod-2", "x": 80, "y": 60, "rotation": 90}}, ...]}},
    {{"items": [{{"id": "prod-4", "x": 30, "y": 200, "rotation": 0}}, ...]}}
  ]
}}
Each layout should have 3-5 items. Positions must be within room bounds. x,y are in cm from top-left.
Return ONLY valid JSON."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_completion_tokens=1024,
        )
        raw = response.choices[0].message.content.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1].rsplit("```", 1)[0]
        layout_data = json.loads(raw)

        # Enrich layout items with full product data
        for layout in layout_data.get("layouts", []):
            enriched = []
            for item in layout.get("items", []):
                prod = next((p for p in PRODUCT_CATALOG if p["id"] == item["id"]), None)
                if prod:
                    enriched.append({**prod, "x": item.get("x", 0), "y": item.get("y", 0), "rotation": item.get("rotation", 0)})
            layout["items"] = enriched

        return layout_data
    except Exception as e:
        print(f"Layout Agent error: {e}")
        # Fallback
        return {
            "layouts": [
                {"items": [{**p, "x": 50 + i * 100, "y": 50 + i * 60, "rotation": 0} for i, p in enumerate(PRODUCT_CATALOG[:4])]},
                {"items": [{**p, "x": 80 + i * 80, "y": 30 + i * 70, "rotation": 0} for i, p in enumerate(PRODUCT_CATALOG[2:6])]},
                {"items": [{**p, "x": 30 + i * 110, "y": 40 + i * 50, "rotation": 0} for i, p in enumerate(PRODUCT_CATALOG[4:8])]},
            ]
        }
