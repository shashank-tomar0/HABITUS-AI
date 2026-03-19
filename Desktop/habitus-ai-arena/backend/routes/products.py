"""
Products routes — /api/v1/products/*
Matches frontend: api.products.search
"""
from fastapi import APIRouter
from backend.agents.commerce import search_products

router = APIRouter()


@router.get("/search")
async def search(room_id: str = "", query: str = "", budget_min: int = 0, budget_max: int = 999999, category: str = ""):
    """Semantic product search powered by Groq."""
    result = await search_products(query=query, room_id=room_id, budget_min=budget_min, budget_max=budget_max, category=category)
    return {"data": result}
