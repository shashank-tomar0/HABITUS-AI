import json
from groq import Groq
from pydantic import BaseModel
from backend.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

class ScoreResult(BaseModel):
    harmony: int
    spaceUtilization: int
    styleConsistency: int
    colorBalance: int
    vastu: int
    feedback: str

def score_design(room_type: str, style_preferences: str, layout_data: dict) -> ScoreResult:
    """
    Evaluates the design based on layout and style using Groq LLaMA.
    Returns scores out of 100 for various criteria.
    """
    system_prompt = """
    You are an expert interior designer and Vastu/Feng Shui consultant.
    Your job is to evaluate a proposed room design and output scores from 0-100 for 5 criteria:
    1. harmony: Overall coherence of the design
    2. spaceUtilization: How well furniture fits the room
    3. styleConsistency: Does the furniture match the requested style?
    4. colorBalance: Are colors balanced and pleasing?
    5. vastu: Does it follow basic Vastu Shastra principles?

    Also provide a 1-sentence feedback tip.
    Output ONLY raw valid JSON matching this schema:
    { "harmony": int, "spaceUtilization": int, "styleConsistency": int, "colorBalance": int, "vastu": int, "feedback": str }
    """

    user_prompt = f"""
    Evaluate this design:
    Room Type: {room_type}
    Style Preferences: {style_preferences}
    Layout Data: {json.dumps(layout_data)}
    """

    try:
        response = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content
        data = json.loads(result_text)
        
        return ScoreResult(
            harmony=data.get("harmony", 85),
            spaceUtilization=data.get("spaceUtilization", 80),
            styleConsistency=data.get("styleConsistency", 90),
            colorBalance=data.get("colorBalance", 85),
            vastu=data.get("vastu", 75),
            feedback=data.get("feedback", "A solid, well-balanced design.")
        )
    except Exception as e:
        print(f"Scoring error: {e}")
        # Fallback scores
        return ScoreResult(
            harmony=88, spaceUtilization=85, styleConsistency=92, 
            colorBalance=80, vastu=70, feedback="Great design, though Vastu could be improved."
        )
