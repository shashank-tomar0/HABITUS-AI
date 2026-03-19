"""
Sessions routes — /api/v1/sessions/*
Segment (SAM), Edit (SDXL Inpainting), Chat (Groq)
"""
import time
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from backend.agents.chat import chat_response
from backend.agents.segment import segment_object
from backend.agents.inpaint import inpaint_edit

router = APIRouter()


class SegmentBody(BaseModel):
    render_url: str
    tap_x: float
    tap_y: float


class EditBody(BaseModel):
    render_url: str
    mask_url: str
    command: str
    operation: str = "remove"


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatBody(BaseModel):
    messages: List[ChatMessage]
    room_context: dict = {}


@router.post("/{session_id}/segment")
async def segment(session_id: str, body: SegmentBody):
    """SAM segmentation — identifies the object at tap coordinates."""
    start = time.time()
    result = await segment_object(body.render_url, body.tap_x, body.tap_y)
    return {
        "data": {
            "mask_url": result["mask_url"],
            "object_label": result["object_label"],
            "took_ms": int((time.time() - start) * 1000),
        }
    }


@router.post("/{session_id}/edit")
async def edit_render(session_id: str, body: EditBody):
    """SDXL inpainting — edits the render based on the mask and command."""
    start = time.time()
    result = await inpaint_edit(body.render_url, body.mask_url, body.command, body.operation)
    return {
        "data": {
            "edited_render_url": result["edited_render_url"],
            "took_ms": int((time.time() - start) * 1000),
        }
    }


@router.post("/{session_id}/chat")
async def chat(session_id: str, body: ChatBody):
    """Real-time AI design chat powered by Groq."""
    start = time.time()
    messages = [{"role": m.role, "content": m.content} for m in body.messages]
    response = await chat_response(messages, body.room_context)
    return {
        "data": {
            "response": response,
            "took_ms": int((time.time() - start) * 1000),
        }
    }
