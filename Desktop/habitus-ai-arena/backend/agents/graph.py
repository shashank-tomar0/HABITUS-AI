from typing import Annotated, List, Union
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class AgentState(TypedDict):
    """
    The state of the Habitus AI design process.
    """
    room_id: str
    original_image_url: str
    user_style_clip: List[float]
    detected_objects: List[dict]
    layout_constraints: List[dict]
    recommended_products: List[dict]
    final_render_url: str
    status: str

def vision_agent(state: AgentState):
    print("--- RUNNING VISION AGENT ---")
    # This would call GPT-4V/MiDaS
    return {"detected_objects": [{"item": "sofa", "box": [0, 0, 100, 100]}], "status": "vision_complete"}

def style_agent(state: AgentState):
    print("--- RUNNING STYLE AGENT ---")
    # This would call OpenCLIP
    return {"user_style_clip": [0.1, 0.2, 0.3], "status": "style_complete"}

def layout_agent(state: AgentState):
    print("--- RUNNING LAYOUT AGENT ---")
    # This would run the constraint solver
    return {"layout_constraints": [{"placement": "center"}], "status": "layout_complete"}

def commerce_agent(state: AgentState):
    print("--- RUNNING COMMERCE AGENT ---")
    # This would run semantic search in vector DB
    return {"recommended_products": [{"id": "p1", "name": "Modern Sofa"}], "status": "commerce_complete"}

# Build the graph
workflow = StateGraph(AgentState)

# Add nodes
workflow.add_node("vision", vision_agent)
workflow.add_node("style", style_agent)
workflow.add_node("layout", layout_agent)
workflow.add_node("commerce", commerce_agent)

# Define edges
workflow.add_edge(START, "vision")
workflow.add_edge("vision", "style")
workflow.add_edge("style", "layout")
workflow.add_edge("layout", "commerce")
workflow.add_edge("commerce", END)

# Compile
app = workflow.compile()
