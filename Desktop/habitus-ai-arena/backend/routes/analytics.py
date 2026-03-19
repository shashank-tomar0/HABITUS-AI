"""
Analytics routes — /api/v1/retailer/*
Matches frontend: api.analytics.get
"""
import random
import time
from datetime import datetime, timedelta
from fastapi import APIRouter

router = APIRouter()


@router.get("/analytics")
async def get_analytics(from_date: str = "", to_date: str = ""):
    """Retailer analytics dashboard data."""
    return {
        "data": {
            "gmv_total": 842300,
            "commission_total": 25269,
            "conversion_rate": 34.2,
            "top_products": [
                {"id": "prod-1", "name": "Velvet Sofa", "description": "3-seater modern velvet sofa", "price": 24500, "imageUrl": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75", "category": "sofa"},
                {"id": "prod-2", "name": "Oak Coffee Table", "description": "Solid oak coffee table", "price": 8900, "imageUrl": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=75", "category": "table"},
                {"id": "prod-4", "name": "Accent Chair", "description": "Mid-century accent chair", "price": 12800, "imageUrl": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=75", "category": "chair"},
            ],
            "style_clusters": [
                {"name": "Japandi", "conversion": 42},
                {"name": "Minimalist", "conversion": 38},
                {"name": "Scandinavian", "conversion": 31},
                {"name": "Maximalist", "conversion": 19},
            ],
            "daily_breakdown": [
                {
                    "date": (datetime.now() - timedelta(days=29 - i)).strftime("%Y-%m-%d"),
                    "gmv": 15000 + random.randint(0, 30000),
                    "sessions": 30 + random.randint(0, 70),
                }
                for i in range(30)
            ],
        }
    }
