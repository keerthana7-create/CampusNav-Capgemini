# CampusNav AI - FastAPI Python Backend Module
# Built for Capgemini Agentic AI Buildathon Deliverables

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import networkx as nx

app = FastAPI(title="CampusNav AI API Server")

# --- DATABASE / MOCK DATA ---
CAMPUS_NODES = [
    {"id": "gate", "name": "Main Gate Entry", "x": 10, "y": 80, "category": "administrative"},
    {"id": "admin", "name": "Admin Block Central", "x": 30, "y": 65, "category": "administrative"},
    {"id": "library", "name": "Central Library", "x": 45, "y": 35, "category": "academic"},
    {"id": "engineering", "name": "Engineering Block", "x": 75, "y": 30, "category": "academic"},
    {"id": "canteen", "name": "Campus Food Court", "x": 25, "y": 35, "category": "food"},
    {"id": "health", "name": "Campus First-Aid Clinic", "x": 15, "y": 35, "category": "medical"},
    {"id": "placement", "name": "Placement Center", "x": 62, "y": 50, "category": "academic"}
]

CAMPUS_EDGES = [
    {"source": "gate", "target": "admin", "distance": 120, "has_stairs": False},
    {"source": "gate", "target": "health", "distance": 150, "has_stairs": False},
    {"source": "admin", "target": "health", "distance": 80, "has_stairs": False},
    {"source": "admin", "target": "library", "distance": 95, "has_stairs": True},
    {"source": "library", "target": "engineering", "distance": 150, "has_stairs": False}
]

# --- REQUEST / RESPONSE SCHEMAS ---
class RouteRequest(BaseModel):
    start_node: str
    end_node: str
    accessibility_preferred: bool

class AgentQuery(BaseModel):
    query: str

# --- CORE DIJKSTRA ALGORITHM ---
def find_shortest_link(start: str, end: str, accessible: bool):
    graph = nx.Graph()
    for node in CAMPUS_NODES:
        graph.add_node(node["id"], **node)
    
    for edge in CAMPUS_EDGES:
        if accessible and edge["has_stairs"]:
            continue # Bypass steps if requested
        graph.add_edge(edge["source"], edge["target"], weight=edge["distance"])
    
    try:
        path = nx.shortest_path(graph, source=start, target=end, weight="weight")
        distance = nx.shortest_path_length(graph, source=start, target=end, weight="weight")
        return {"path": path, "distance": distance, "is_accessible": accessible, "warnings": []}
    except Exception:
        # Fallback
        if accessible:
            return {"path": [], "distance": 0, "is_accessible": False, "warnings": ["No step-free route found."]}
        raise HTTPException(status_code=404, detail="Path not found.")

@app.get("/api/campus/graph")
def get_graph():
    return {"nodes": CAMPUS_NODES, "edges": CAMPUS_EDGES}

@app.post("/api/campus/route")
def calculate_route(req: RouteRequest):
    return find_shortest_link(req.start_node, req.end_node, req.accessibility_preferred)

@app.post("/api/agent/run")
def execute_agent(q: AgentQuery):
    # Agentic tool routing mock logic (returns matching tool)
    text = q.query.lower()
    if "emergency" in text or "accident" in text:
        return {"intent": "emergency", "selected_tool": "Emergency Tool", "answer": "Synthesized emergency medical route compiled.", "route": find_shortest_link("gate", "health", True)}
    
    return {"intent": "routing", "selected_tool": "Route Tool", "answer": "Standard Dijkstra path compiled.", "route": find_shortest_link("gate", "library", False)}
