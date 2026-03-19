"""
Style Agent — Uses Groq to analyze user style preferences and generate recommendations.
"""
import json
from groq import Groq
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)


async def analyze_style(room_analysis: dict, user_mode: str, user_signals: dict = None) -> dict:
    """
    Analyze style based on room data and user interaction mode.
    user_signals can contain: chat_prompt, swipe_signals, etc.
    """
    signals_text = ""
    if user_signals:
        if user_signals.get("chat_prompt"):
            signals_text = f"User said: \"{user_signals['chat_prompt']}\""
        elif user_signals.get("swipe_signals"):
            accepted = [s["image_url"] for s in user_signals["swipe_signals"] if s.get("accepted")]
            signals_text = f"User liked these styles: {accepted[:3]}"

    prompt = f"""You are a style analysis AI for interior design.

Room analysis: {json.dumps(room_analysis)}
User interaction mode: {user_mode}
{signals_text}

Return a JSON object:
{{
  "style_cluster": "Modern Minimalist",
  "color_palette": ["#2C2C2C", "#F5F0E8", "#8B7355", "#E8DCC8"],
  "material_preferences": ["oak wood", "linen", "marble"],
  "rationale": "Based on the room's existing layout and the user's preferences...",
  "mood": "calm and sophisticated"
}}
Return ONLY valid JSON."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_completion_tokens=512,
        )
        raw = response.choices[0].message.content.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(raw)
    except Exception as e:
        print(f"Style Agent error: {e}")
        return {
            "style_cluster": "Modern Minimalist",
            "color_palette": ["#2C2C2C", "#F5F0E8", "#8B7355"],
            "material_preferences": ["wood", "fabric"],
            "rationale": "Default style recommendation",
            "mood": "contemporary",
        }
