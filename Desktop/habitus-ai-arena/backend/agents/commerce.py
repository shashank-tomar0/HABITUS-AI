import httpx
import json
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

# IKEA search API endpoint (India region example)
IKEA_SEARCH_URL = "https://sik.search.blue.ikea.net/in/en/search"

async def search_products(query: str = "", room_id: str = "", budget_min: int = 0, budget_max: int = 999999, category: str = "") -> dict:
    """Search real IKEA products using their public search API."""
    
    search_query = query or category or "furniture"
    
    # 1. Use Groq to optimize the search query for IKEA's search engine
    try:
        refine_prompt = f"""Convert this interior design intent: "{search_query}" 
into a simple 2-3 word IKEA search query (e.g. "gray velvet sofa", "oak coffee table").
Return ONLY the search string, no quotes or explanation."""
        
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": refine_prompt}],
            temperature=0,
            max_completion_tokens=20,
        )
        ikea_query = response.choices[0].message.content.strip()
    except Exception as e:
        print(f"IKEA query refinement error: {e}")
        ikea_query = search_query

    # 2. Fetch from IKEA Search API
    try:
        async with httpx.AsyncClient() as httpx_client:
            params = {
                "q": ikea_query,
                "size": 6,
                "columns": 2
            }
            resp = await httpx_client.get(IKEA_SEARCH_URL, params=params)
            resp.raise_for_status()
            data = resp.json()

            raw_results = data.get("results", [])[0].get("items", []) if data.get("results") else []
            
            real_products = []
            for item in raw_results:
                product = item.get("product", {})
                if not product: continue
                
                # Extract clean data
                name = product.get("name", "IKEA Product")
                description = product.get("tcnAbbreviation", "") or product.get("typeName", "")
                price = product.get("salesPrice", {}).get("num", 0)
                image_url = product.get("mainImageUrl", "")
                buy_url = product.get("pipUrl", "")

                real_products.append({
                    "id": product.get("id", f"ikea-{name}"),
                    "name": f"{name} {description}".strip(),
                    "description": f"Official IKEA {name}",
                    "price": price,
                    "imageUrl": image_url,
                    "category": category or "furniture",
                    "buyUrl": buy_url
                })

            return {"products": real_products, "took_ms": 850}

    except Exception as e:
        print(f"IKEA scraping error: {e}")
        # Fallback to empty list or keep previous static logic if preferred
        return {"products": [], "error": str(e), "took_ms": 100}

