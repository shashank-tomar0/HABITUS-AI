"""
Chat Agent — Uses Groq for real-time design conversation.
"""
import json
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

SYSTEM_PROMPT = """You are Habitus AI, an expert interior design assistant. You help users design their rooms.

You have access to the following context about the user's room:
- You can see their room dimensions and detected objects
- You understand different interior design styles (Modern, Scandinavian, Japandi, Minimalist, Maximalist, etc.)
- You can suggest furniture placement, color palettes, materials, and lighting

Rules:
- Be conversational and friendly, like a professional interior designer
- Keep responses concise (2-3 sentences max)
- Ask follow-up questions to understand preferences
- When you have enough info, offer to generate a design
- Reference specific products when recommending
- Use metric measurements (cm/m)"""


async def chat_response(messages: list[dict], room_context: dict = None) -> str:
    """Generate a chat response using Groq."""
    system_msg = SYSTEM_PROMPT
    if room_context:
        system_msg += f"\n\nRoom context: {json.dumps(room_context)}"

    groq_messages = [{"role": "system", "content": system_msg}]
    for msg in messages:
        groq_messages.append({"role": msg["role"], "content": msg["content"]})

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=groq_messages,
            temperature=0.7,
            max_completion_tokens=256,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"Chat Agent error: {e}")
        return "I'd love to help you design this space! What style are you drawn to — modern, Scandinavian, or something else?"
