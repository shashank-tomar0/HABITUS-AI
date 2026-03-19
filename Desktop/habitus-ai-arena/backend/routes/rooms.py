"""
Rooms routes — /api/v1/rooms/*
Matches frontend: api.rooms.scan, api.rooms.list, api.rooms.get, api.rooms.recommend, api.rooms.render
"""
import time
import uuid
from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel
from typing import List, Optional
from backend.agents.vision import analyze_room_image
from backend.agents.style import analyze_style
from backend.agents.layout import generate_layouts, PRODUCT_CATALOG
from backend.agents.render import generate_render
from backend.db import db

router = APIRouter()

# In-memory store (in production: Supabase)
rooms_db = {}
sessions_db = {}


class RecommendBody(BaseModel):
    mode: str = "choices"
    chat_prompt: Optional[str] = None
    swipe_signals: Optional[List[dict]] = None
    layout_overrides: Optional[List[dict]] = None


class RenderBody(BaseModel):
    session_id: str
    layout_index: int = 0


@router.post("/scan")
async def scan_room(image: UploadFile = File(...)):
    """Upload a room image → Vision Agent analyzes it."""
    start = time.time()
    image_bytes = await image.read()
    
    # Run Vision Agent (Groq)
    analysis = await analyze_room_image(image_bytes, image.filename or "room.jpg")
    
    # We'll use the user ID later, but for now we create a standalone room record
    room_id = str(uuid.uuid4())
    room_data = {
        "id": room_id,
        "name": f"Room {len(rooms_db) + 1}",
        "analysis": analysis,
        "thumbnail_url": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=75",
        "width_cm": analysis.get("dimensions", {}).get("width_cm", 400),
        "depth_cm": analysis.get("dimensions", {}).get("depth_cm", 350),
        "ceiling_cm": analysis.get("dimensions", {}).get("ceiling_cm", 270),
    }

    # Save to Supabase (or fallback to local if not configured)
    await db.insert_room(room_data)
    rooms_db[room_id] = room_data

    return {
        "data": {
            "room_id": room_id,
            "objects": analysis.get("objects", []),
            "depth_map_url": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=75",
            "floor_polygon": analysis.get("floor_polygon", []),
            "dimensions": analysis.get("dimensions", {}),
            "took_ms": int((time.time() - start) * 1000),
        }
    }


@router.get("")
async def list_rooms():
    """List all scanned rooms."""
    if db.enabled:
        rooms = await db.get_rooms()
        if rooms:
            return {"data": rooms}

    if not rooms_db:
        # Return demo data if no rooms scanned yet
        return {
            "data": [
                {"id": "room-1", "name": "Modern Living Room", "width_cm": 420, "depth_cm": 380, "ceiling_cm": 270, "thumbnail_url": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=75", "session_count": 5, "created_at": "2024-01-01T00:00:00Z", "updated_at": "2024-01-02T00:00:00Z", "objects": [{"label": "sofa", "confidence": 0.95, "bbox": [100, 200, 300, 150]}]},
                {"id": "room-2", "name": "Cozy Bedroom", "width_cm": 350, "depth_cm": 400, "ceiling_cm": 270, "thumbnail_url": "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=600&q=75", "session_count": 3, "created_at": "2024-01-01T00:00:00Z", "updated_at": "2024-01-02T00:00:00Z", "objects": []},
            ]
        }
    return {"data": list(rooms_db.values())}


@router.get("/{room_id}")
async def get_room(room_id: str):
    """Get a single room."""
    if db.enabled:
        room = await db.get_room(room_id)
        if room:
            return {"data": room}

    room = rooms_db.get(room_id)
    if room:
        return {"data": room}
    return {"data": {"id": room_id, "name": "Room", "analysis": {}, "objects": []}}


@router.post("/{room_id}/recommend")
async def recommend(room_id: str, body: RecommendBody):
    """Run Style + Layout agents → return recommendations."""
    start = time.time()
    room = rooms_db.get(room_id, {})
    analysis = room.get("analysis", {})

    # Style Agent
    user_signals = {}
    if body.chat_prompt:
        user_signals["chat_prompt"] = body.chat_prompt
    if body.swipe_signals:
        user_signals["swipe_signals"] = body.swipe_signals

    style_result = await analyze_style(analysis, body.mode, user_signals)
    
    # Layout Agent
    layout_result = await generate_layouts(analysis, style_result)

    session_id = f"session-{uuid.uuid4().hex[:8]}"
    sessions_db[session_id] = {
        "room_id": room_id,
        "style": style_result,
        "layouts": layout_result.get("layouts", []),
    }

    return {
        "data": {
            "session_id": session_id,
            "layouts": layout_result.get("layouts", []),
            "products": PRODUCT_CATALOG,
            "style_cluster": style_result.get("style_cluster", "Modern"),
            "rationale": style_result.get("rationale", "AI-generated recommendation"),
            "took_ms": int((time.time() - start) * 1000),
        }
    }


@router.post("/{room_id}/render")
async def render(room_id: str, body: RenderBody):
    """Generate an AI render using Replicate SDXL."""
    start = time.time()
    
    # Get session data
    session = sessions_db.get(body.session_id, {})
    style_result = session.get("style", {"style_cluster": "modern minimalist"})
    room = rooms_db.get(room_id, {})
    analysis = room.get("analysis", {})
    layouts = session.get("layouts", [])
    layout = layouts[body.layout_index] if body.layout_index < len(layouts) else None

    # Run Render Agent (Replicate SDXL)
    render_result = await generate_render(style_result, analysis, layout)

    return {
        "data": {
            "render_url": render_result["render_url"],
            "panorama_url": render_result["panorama_url"],
            "took_ms": int((time.time() - start) * 1000),
        }
    }

