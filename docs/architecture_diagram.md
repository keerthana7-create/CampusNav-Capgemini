# CampusNav AI — System Architecture & Agentic Dataflow

This document presents the detailed architectural specifications, data models, sequence behaviors, and algorithm parameters deployed inside the **CampusNav AI** Agentic Platform.

---

## 1. Modular System Architecture Block Diagram

```gsv
                       +----------------------------------+
                       |      Web Client Interface        |
                       |  (React/TypeScript/Tailwind CSS) |
                       +----------------+-----------------+
                                        | POST JSON payload
                                        v
                       +----------------+-----------------+
                       |    Node.js / Express Gateway     |
                       |       Port 3000 Router           |
                       +----------------+-----------------+
                                        | Unifies Flow
                                        v
                       +----------------+-----------------+
                       |    Agent Execution Controller   |
                       |   (Think-Act-Observe-Output)     |
                       +-------+--------+---------+-------+
                               |        |         |
           +-------------------+        |         +-------------------------+
           |                            |                                   |
           v                            v                                   v
+-----------------------+   +------------+------------+         +-------------+-----------+
|    Intent Decoder     |   | Dijkstra Path Generator |         | Campus Event & Registry |
| (Gemini 3.5 / Regex)  |   | (Standard & Accessible) |         |      (Local Store)      |
+-----------------------+   +-------------------------+         +-------------------------+
```

---

## 2. Sequence Diagram (User ➔ Agentic Routing ➔ Synthesis)

```
[User Interface]           [Agent Gateway]          [Dijkstra Engine]        [Gemini 3.5 API]
       |                           |                        |                       |
       |----- Prompt Query ------->|                        |                       |
       |     ("Find step-free")    |                        |                       |
       |                           |----- Classify Intent ->|                       |
       |                           |      and parameters    |                       |
       |                           |                        |                       |
       |                           |--- Calculate Route --->|                       |
       |                           |    (Avoid Stairs)      |                       |
       |                           |<-- Path Coordinates ---|                       |
       |                           |                                                |
       |                           |--------------- Assemble Synth Payload -------->|
       |                           |<-------------- Natural Dialect Result --------|
       |                           |                                                |
       |<---- Visual Render -------|                                                |
       |      Route + Chat         |                                                |
```

---

## 3. Dijkstra Graph Routing Protocol

### Node Weight Function
For standard navigation:
$$W(u, v) = \text{Distance}(u, v)$$

For accessibility routing:
$$W(u, v) = \begin{cases} 
      \infty & \text{if } \text{edge.hasStairs} = \text{true} \\
      \text{Distance}(u, v) & \text{otherwise}
   \end{cases}$$

If our strict Dijkstra search returns an unreachable condition ($\infty$), the failover algorithm automatically falls back to the standard shortest route, generating an alert warning identifying key stair obstacles along the path.

---

## 4. Local Campus Graph Dataset (Sample Preview)

```json
{
  "nodes": [
    { "id": "gate", "name": "Main Gate Entry", "x": 10, "y": 80 },
    { "id": "admin", "name": "Admin Block Central", "x": 30, "y": 65 },
    { "id": "library", "name": "Central Library", "x": 45, "y": 35 }
  ],
  "edges": [
    { "source": "gate", "target": "admin", "distance": 120, "hasStairs": false },
    { "source": "admin", "target": "library", "distance": 95, "hasStairs": true }
  ]
}
```
---
*Developed as a high-performance blueprint for the Capgemini Agentic AI Buildathon.*
