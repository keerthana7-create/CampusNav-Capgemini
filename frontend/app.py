# CampusNav AI - Streamlit Python Frontend Console
# Built for Capgemini Agentic AI Buildathon Deliverables

import streamlit as st
import requests

st.set_page_config(page_title="CampusNav AI Dashboard", layout="wide")

st.sidebar.title("🧭 CampusNav AI")
st.sidebar.markdown("---")
tab_select = st.sidebar.radio(
    "Navigation Menu",
    ["Overview Dashboard", "Route Finder", "Accessibility Paths", "Events Register", "Conversational Agent"]
)

API_URL = "http://localhost:8000/api"

# 1. OVERVIEW DASHBOARD
if tab_select == "Overview Dashboard":
    st.title("🏫 Overview Command Center")
    col1, col2, col3 = st.columns(3)
    col1.metric("Campus Hubs", "10 Nodes")
    col2.metric("Connected Paths", "17 Lanes")
    col3.metric("Wheelchair Step-free Ratio", "82%")
    
    st.write("Welcome to the CampusNav AI command center. Use the sidebar to query spatial routes.")

# 2. DIJKSTRA ROUTE FINDER
elif tab_select == "Route Finder":
    st.title("🗺️ Dijkstra Route Finder")
    start = st.selectbox("Select Start Node", ["gate", "admin", "library", "engineering", "canteen"])
    end = st.selectbox("Select Target Node", ["library", "engineering", "canteen", "health", "placement"])
    wheelchair = st.checkbox("Prefer Wheelchair-Friendly Route")
    
    if st.button("Calculate Shortest Path"):
        payload = {"start_node": start, "end_node": end, "accessibility_preferred": wheelchair}
        try:
            res = requests.post(f"{API_URL}/campus/route", json=payload).json()
            st.success(f"Route Calculated! Walk Distance: {res.get('distance', 0)} meters.")
            st.info(f"Checkpoints: {' ➔ '.join(res.get('path', []))}")
        except Exception:
            st.error("Failed contacting FastAPI backend. Ensure uvicorn service is operational.")

# 3. CONVERSATIONAL AGENT
elif tab_select == "Conversational Agent":
    st.title("🤖 Chat Assistant Agent")
    query = st.text_input("Ask anything, e.g., 'How do I reach the sports field step-free?'")
    if st.button("Submit Query"):
        if query:
            try:
                res = requests.post(f"{API_URL}/agent/run", json={"query": query}).json()
                st.write("**Agent Response:**")
                st.info(res.get("answer", "No response assembled."))
                st.write(f"*Tool Triggered:* `{res.get('selected_tool', 'None')}`")
            except Exception:
                st.error("FastAPI server offline.")
else:
    st.title("📑 Campus Schedules")
    st.write("Dynamic records schedule listed in database.")
