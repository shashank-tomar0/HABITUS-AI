"""
Layout Agent — Uses Groq to generate furniture placement layouts.
"""
import json
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

# Product catalog with real retailer buy links
PRODUCT_CATALOG = [
    # ── Sofas ──
    {"id": "prod-1", "name": "Velvet Sofa", "description": "3-seater modern velvet sofa in charcoal grey", "price": 24500, "imageUrl": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75", "category": "sofa", "dimensions": {"width": 220, "depth": 90, "height": 85}, "buyUrl": "https://www.ikea.com/in/en/cat/sofas-fu003/"},
    {"id": "prod-9", "name": "L-Shape Sectional", "description": "Spacious L-shape sectional sofa with chaise", "price": 38900, "imageUrl": "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&q=75", "category": "sofa", "dimensions": {"width": 280, "depth": 180, "height": 85}, "buyUrl": "https://www.pepperfry.com/category/l-shaped-sofas.html"},
    {"id": "prod-10", "name": "Loveseat", "description": "Compact 2-seater loveseat in beige linen", "price": 16500, "imageUrl": "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400&q=75", "category": "sofa", "dimensions": {"width": 150, "depth": 85, "height": 80}, "buyUrl": "https://www.urbanladder.com/two-seater-sofas"},
    # ── Tables ──
    {"id": "prod-2", "name": "Oak Coffee Table", "description": "Solid oak coffee table with shelf", "price": 8900, "imageUrl": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=75", "category": "table", "dimensions": {"width": 120, "depth": 60, "height": 45}, "buyUrl": "https://www.ikea.com/in/en/cat/coffee-tables-10382/"},
    {"id": "prod-8", "name": "Side Table", "description": "Marble top side table with gold legs", "price": 6100, "imageUrl": "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&q=75", "category": "table", "dimensions": {"width": 50, "depth": 50, "height": 55}, "buyUrl": "https://www.pepperfry.com/category/side-and-end-tables.html"},
    {"id": "prod-11", "name": "Dining Table", "description": "6-seater walnut dining table", "price": 22000, "imageUrl": "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400&q=75", "category": "table", "dimensions": {"width": 180, "depth": 90, "height": 75}, "buyUrl": "https://www.ikea.com/in/en/cat/dining-tables-21825/"},
    {"id": "prod-12", "name": "Study Desk", "description": "Minimalist oak study desk with drawers", "price": 11500, "imageUrl": "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&q=75", "category": "table", "dimensions": {"width": 120, "depth": 60, "height": 75}, "buyUrl": "https://www.urbanladder.com/study-tables"},
    # ── Chairs ──
    {"id": "prod-4", "name": "Accent Chair", "description": "Mid-century accent chair in mustard", "price": 12800, "imageUrl": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=75", "category": "chair", "dimensions": {"width": 75, "depth": 80, "height": 85}, "buyUrl": "https://www.pepperfry.com/category/accent-chairs.html"},
    {"id": "prod-13", "name": "Dining Chair Set", "description": "Set of 4 solid wood dining chairs", "price": 15600, "imageUrl": "https://images.unsplash.com/photo-1503602642458-232111445657?w=400&q=75", "category": "chair", "dimensions": {"width": 45, "depth": 50, "height": 90}, "buyUrl": "https://www.ikea.com/in/en/cat/dining-chairs-25219/"},
    {"id": "prod-14", "name": "Office Chair", "description": "Ergonomic mesh office chair", "price": 9800, "imageUrl": "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=75", "category": "chair", "dimensions": {"width": 65, "depth": 65, "height": 110}, "buyUrl": "https://www.urbanladder.com/office-chairs"},
    # ── Lighting ──
    {"id": "prod-3", "name": "Floor Lamp", "description": "Minimalist arc floor lamp", "price": 4200, "imageUrl": "https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&q=75", "category": "lighting", "dimensions": {"width": 40, "depth": 40, "height": 180}, "buyUrl": "https://www.ikea.com/in/en/cat/floor-lamps-10731/"},
    {"id": "prod-15", "name": "Pendant Light", "description": "Brass pendant light for dining area", "price": 3800, "imageUrl": "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=400&q=75", "category": "lighting", "dimensions": {"width": 35, "depth": 35, "height": 40}, "buyUrl": "https://www.pepperfry.com/category/pendant-lights.html"},
    {"id": "prod-16", "name": "Table Lamp", "description": "Ceramic table lamp with linen shade", "price": 2400, "imageUrl": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&q=75", "category": "lighting", "dimensions": {"width": 25, "depth": 25, "height": 50}, "buyUrl": "https://www.urbanladder.com/table-lamps"},
    # ── Storage ──
    {"id": "prod-5", "name": "Bookshelf", "description": "Industrial open bookshelf in black metal", "price": 7600, "imageUrl": "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400&q=75", "category": "storage", "dimensions": {"width": 80, "depth": 35, "height": 200}, "buyUrl": "https://www.ikea.com/in/en/cat/bookcases-10382/"},
    {"id": "prod-17", "name": "Wardrobe", "description": "2-door sliding wardrobe in walnut finish", "price": 28000, "imageUrl": "https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=400&q=75", "category": "storage", "dimensions": {"width": 180, "depth": 60, "height": 220}, "buyUrl": "https://www.pepperfry.com/category/wardrobes.html"},
    {"id": "prod-18", "name": "TV Console", "description": "Low profile TV unit with drawers", "price": 12400, "imageUrl": "https://images.unsplash.com/photo-1615873968403-89e068629265?w=400&q=75", "category": "storage", "dimensions": {"width": 160, "depth": 40, "height": 50}, "buyUrl": "https://www.urbanladder.com/tv-units"},
    # ── Beds ──
    {"id": "prod-19", "name": "King Bed Frame", "description": "Upholstered king bed in light grey", "price": 32000, "imageUrl": "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=400&q=75", "category": "bed", "dimensions": {"width": 200, "depth": 220, "height": 120}, "buyUrl": "https://www.ikea.com/in/en/cat/beds-bm003/"},
    {"id": "prod-20", "name": "Nightstand", "description": "Modern 2-drawer nightstand", "price": 5200, "imageUrl": "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&q=75", "category": "table", "dimensions": {"width": 50, "depth": 40, "height": 55}, "buyUrl": "https://www.pepperfry.com/category/bedside-tables.html"},
    # ── Decor ──
    {"id": "prod-6", "name": "Area Rug", "description": "Hand-woven geometric rug in ivory", "price": 5400, "imageUrl": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=400&q=75", "category": "decor", "dimensions": {"width": 200, "depth": 300, "height": 2}, "buyUrl": "https://www.ikea.com/in/en/cat/rugs-10653/"},
    {"id": "prod-7", "name": "Wall Art Set", "description": "Set of 3 abstract framed prints", "price": 3200, "imageUrl": "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400&q=75", "category": "decor", "dimensions": {"width": 45, "depth": 3, "height": 60}, "buyUrl": "https://www.pepperfry.com/category/wall-art.html"},
    {"id": "prod-21", "name": "Indoor Planter Set", "description": "Set of 3 ceramic planters with stands", "price": 2800, "imageUrl": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&q=75", "category": "decor", "dimensions": {"width": 30, "depth": 30, "height": 80}, "buyUrl": "https://www.urbanladder.com/planters"},
    {"id": "prod-22", "name": "Throw Pillows Set", "description": "Set of 4 velvet cushion covers", "price": 1800, "imageUrl": "https://images.unsplash.com/photo-1584100936595-c0c25b598424?w=400&q=75", "category": "decor", "dimensions": {"width": 45, "depth": 45, "height": 15}, "buyUrl": "https://www.ikea.com/in/en/cat/cushions-18769/"},
    {"id": "prod-23", "name": "Mirror", "description": "Full-length arched mirror with gold frame", "price": 6800, "imageUrl": "https://images.unsplash.com/photo-1618220179428-22790b461013?w=400&q=75", "category": "decor", "dimensions": {"width": 60, "depth": 5, "height": 170}, "buyUrl": "https://www.pepperfry.com/category/mirrors.html"},
    {"id": "prod-24", "name": "Curtains", "description": "Blackout curtains in sage green", "price": 3400, "imageUrl": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400&q=75", "category": "decor", "dimensions": {"width": 140, "depth": 1, "height": 250}, "buyUrl": "https://www.urbanladder.com/curtains"},
    {"id": "prod-25", "name": "Scented Candle Set", "description": "Luxury soy wax candle trio", "price": 1200, "imageUrl": "https://images.unsplash.com/photo-1602607718679-a6fe112dc49a?w=400&q=75", "category": "decor", "dimensions": {"width": 10, "depth": 10, "height": 12}, "buyUrl": "https://www.ikea.com/in/en/cat/candles-10757/"},
]


async def generate_layouts(room_analysis: dict, style_result: dict) -> dict:
    """Generate 3 furniture layout options using Groq."""
    room_dims = room_analysis.get("dimensions", {"width_cm": 400, "depth_cm": 350})

    available_products = json.dumps([{"id": p["id"], "name": p["name"], "width": p["dimensions"]["width"], "depth": p["dimensions"]["depth"]} for p in PRODUCT_CATALOG])

    prompt = f"""You are a furniture layout AI. Given a room and style, generate 3 layout options.

Room dimensions: {json.dumps(room_dims)}
Detected objects: {json.dumps(room_analysis.get('objects', []))}
Style: {json.dumps(style_result)}

Available products: {available_products}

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
