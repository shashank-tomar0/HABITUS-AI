"""
Commerce Agent — Uses Groq for semantic product search and recommendations.
"""
import json
from groq import Groq
from backend.config import settings
from backend.agents.layout import PRODUCT_CATALOG

client = Groq(api_key=settings.GROQ_API_KEY)


async def search_products(query: str = "", room_id: str = "", budget_min: int = 0, budget_max: int = 999999, category: str = "") -> dict:
    """Search products using Groq for semantic understanding."""
    filtered = PRODUCT_CATALOG
    if category:
        filtered = [p for p in filtered if p["category"] == category]
    if budget_max < 999999:
        filtered = [p for p in filtered if budget_min <= p["price"] <= budget_max]

    if query:
        # Use Groq to rank products by relevance
        try:
            prompt = f"""Given this search query: "{query}"
And these products: {json.dumps([{{"id": p["id"], "name": p["name"], "description": p["description"], "category": p["category"]}} for p in filtered])}
Return a JSON array of product IDs ranked by relevance to the query. Return ONLY a JSON array of strings like ["prod-1", "prod-3"]."""
            
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_completion_tokens=256,
            )
            raw = response.choices[0].message.content.strip()
            if raw.startswith("```"):
                raw = raw.split("\n", 1)[1].rsplit("```", 1)[0]
            ranked_ids = json.loads(raw)
            ranked = [p for pid in ranked_ids for p in filtered if p["id"] == pid]
            remaining = [p for p in filtered if p["id"] not in ranked_ids]
            filtered = ranked + remaining
        except Exception as e:
            print(f"Commerce search error: {e}")

    return {"products": filtered, "took_ms": 450}
