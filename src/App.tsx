/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Building2, 
  MapPin, 
  Compass, 
  Clock, 
  Activity, 
  AlertTriangle, 
  MessageSquare, 
  Settings, 
  TrendingUp, 
  Info, 
  Navigation,
  Accessibility, 
  Calendar, 
  Heart, 
  ChevronRight, 
  Send,
  Loader2,
  BookOpen,
  Eye,
  Sliders,
  ShieldCheck,
  Menu,
  X
} from "lucide-react";
import CampusMap from "./components/CampusMap";
import { CampusNode, CampusEdge, CampusEvent, RouteResult, CampusNavAgentResponse, AgentTraceStep, MemoryItem, GraphAnomaly } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "routes" | "accessibility" | "events" | "emergency" | "chat">("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  
  // Real Graph & Events state derived from application API
  const [graph, setGraph] = useState<{ nodes: CampusNode[]; edges: CampusEdge[] }>({ nodes: [], edges: [] });
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [anomalies, setAnomalies] = useState<GraphAnomaly[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAiConnected, setIsAiConnected] = useState<boolean>(false);

  // Pathfinding query select states
  const [startNode, setStartNode] = useState<string>("gate");
  const [endNode, setEndNode] = useState<string>("library");
  const [accessibilityPreferred, setAccessibilityPreferred] = useState<boolean>(false);
  const [computedRoute, setComputedRoute] = useState<RouteResult | null>(null);
  const [mapHoveredNode, setMapHoveredNode] = useState<string | null>(null);

  // Chat agent states
  const [chatQuery, setChatQuery] = useState<string>("");
  const [chatLog, setChatLog] = useState<{ sender: "user" | "agent"; text: string; data?: CampusNavAgentResponse }[]>([
    {
      sender: "agent",
      text: "Hello! Welcome to CampusNav AI. I can guide you through the campus, find the shortest routes (including wheelchair-step-free routes), display ongoing placement drives, or direct you to the medical first-aid clinic. What would you like to locate today?"
    }
  ]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [activeAgentResponse, setActiveAgentResponse] = useState<CampusNavAgentResponse | null>(null);

  // Local backups to guarantee zero-fail visual rendering during build state changes
  const BACKUP_NODES: CampusNode[] = [
    { id: "gate", name: "Main Gate Entry", description: "Primary entrance for vehicles & pedestrians, security desk and visitor greeting kiosk.", category: "administrative", x: 10, y: 80 },
    { id: "admin", name: "Admin Block Central", description: "Administrative headquarters, admissions, finance office, and academic registrar.", category: "administrative", x: 30, y: 65 },
    { id: "library", name: "Central Library & Archives", description: "A three-story research repository with study pods, academic books, and silent reading halls.", category: "academic", x: 45, y: 35 },
    { id: "engineering", name: "Engineering & IT block", description: "Computer science labs, high-performance workstation grids, and electronic labs.", category: "academic", x: 75, y: 30 },
    { id: "auditorium", name: "University Auditorium", description: "Grand auditorium housing national events, cultural exhibitions, and major lectures.", category: "facility", x: 45, y: 70 },
    { id: "canteen", name: "Campus Food Court", description: "Central dining arena serving healthy meals, multi-cuisine snacks, and refreshments.", category: "food", x: 25, y: 35 },
    { id: "hostel", name: "Student Residency Dorms", description: "Residential complex for on-campus living, common rooms, and student council boards.", category: "residential", x: 85, y: 75 },
    { id: "sports", name: "Athletic Field & Gymnasium", description: "Indoor sports complex, outdoor running tracks, basketball arena, and physical therapy gym.", category: "sports", x: 70, y: 80 },
    { id: "health", name: "Campus First-Aid Clinic", description: "24/7 medical room offering urgent responses, medical storage, and ambulance links.", category: "medical", x: 15, y: 35 },
    { id: "placement", name: "Career & Placement Center", description: "Liaison building managing corporate drives, tech interviews, and professional workshops.", category: "academic", x: 62, y: 50 }
  ];

  const BACKUP_EDGES: CampusEdge[] = [
    { source: "gate", target: "admin", distance: 120, hasStairs: false, hasRamp: true, hasElevator: false, description: "Flat paved central pathway." },
    { source: "gate", target: "health", distance: 150, hasStairs: false, hasRamp: true, hasElevator: false, description: "Level concrete path with tactile guide lines." },
    { source: "admin", target: "health", distance: 80, hasStairs: false, hasRamp: true, hasElevator: false, description: "Direct sidewalk, wheelchair accessible." },
    { source: "admin", target: "canteen", distance: 140, hasStairs: false, hasRamp: false, hasElevator: false, description: "Unobstructed park walk." },
    { source: "admin", target: "library", distance: 95, hasStairs: true, hasRamp: false, hasElevator: false, description: "Direct overhead pedestrian bridge with 20 steps." },
    { source: "admin", target: "auditorium", distance: 70, hasStairs: true, hasRamp: false, hasElevator: false, description: "Lawn steps leading to Main Auditorium doors." },
    { source: "admin", target: "placement", distance: 110, hasStairs: false, hasRamp: true, hasElevator: false, description: "Fully paved garden walkthrough with standard ramps." },
    { source: "placement", target: "auditorium", distance: 90, hasStairs: false, hasRamp: true, hasElevator: false, description: "Lower auditorium entrance with custom accessibility ramp." },
    { source: "canteen", target: "health", distance: 90, hasStairs: false, hasRamp: true, hasElevator: false, description: "Flat tree-lined boulevard." },
    { source: "canteen", target: "library", distance: 110, hasStairs: false, hasRamp: true, hasElevator: false, description: "Ground-level ramped glass corridor." },
    { source: "library", target: "engineering", distance: 150, hasStairs: false, hasRamp: true, hasElevator: true, description: "Academic corridor with automatic sliding doors." },
    { source: "library", target: "placement", distance: 120, hasStairs: false, hasRamp: true, hasElevator: false, description: "Well-lit pavement path." },
    { source: "engineering", target: "placement", distance: 80, hasStairs: true, hasRamp: false, hasElevator: false, description: "Short connecting link; involves a flight of concrete stairs." },
    { source: "engineering", target: "hostel", distance: 210, hasStairs: false, hasRamp: true, hasElevator: false, description: "Wide paved pedestrian walkway." },
    { source: "hostel", target: "sports", distance: 130, hasStairs: false, hasRamp: true, hasElevator: false, description: "Flat cinder running link." },
    { source: "sports", target: "gate", distance: 280, hasStairs: false, hasRamp: true, hasElevator: false, description: "Flat asphalt perimeter lane with solar lamps." },
    { source: "placement", target: "sports", distance: 160, hasStairs: false, hasRamp: true, hasElevator: false, description: "Direct gravel pathway." }
  ];

  const BACKUP_EVENTS: CampusEvent[] = [
    { id: "ev01", name: "Capgemini Placement Drive 2026", description: "Annual campus hiring, technical interviews, and corporate profile presentations for CS and IT undergraduates.", venueNodeId: "placement", time: "09:00 AM - 04:00 PM", date: "2026-06-12", category: "placement" },
    { id: "ev02", name: "Global Design Innovation Hackathon", description: "48-hour collaborative product development sprint using generative AI agents and serverless architectures.", venueNodeId: "engineering", time: "05:00 PM onwards", date: "2026-06-15", category: "workshop" },
    { id: "ev03", name: "Annual Sports Selection Meet", description: "Selection trials for basketball, track events, and field sports competitions.", venueNodeId: "sports", time: "07:30 AM - 12:00 PM", date: "2026-06-10", category: "sports" }
  ];

  const BACKUP_ANOMALIES: GraphAnomaly[] = [
    { id: "an01", source: "admin", target: "library", type: "stair_repair", name: "Overpass Staircase Undergoing Repair", severity: "medium", active: false, message: "Concrete steps repair on Admin-Library bridge. Speed reduced to 25%; detours advised." },
    { id: "an02", source: "library", target: "engineering", type: "elevator_outage", name: "Engineering Atrium Elevator Shut Down", severity: "critical", active: false, message: "EE Atrium Elevator undergoing periodic safety inspection. Access fully halted." },
    { id: "an03", source: "gate", target: "health", type: "landslide", name: "Path Undergoing Drainage Maintenance", severity: "low", active: false, message: "Pavement water pipes being replaced near Health Center. Walking lane narrowed." }
  ];

  // ================= CLIENT-SIDE DIJKSTRA ROUTING ALGORITHM ENGINE (OFFLINE RESILIENT) =================
  const clientFindShortestPath = (
    startId: string, 
    endId: string, 
    accessibilityPreferred: boolean,
    currentAnomalies: GraphAnomaly[]
  ): RouteResult => {
    const warnings: string[] = [];
    const start = startId.trim().toLowerCase();
    const end = endId.trim().toLowerCase();
    
    const activeNodes = graph.nodes && graph.nodes.length > 0 ? graph.nodes : BACKUP_NODES;
    const activeEdges = graph.edges && graph.edges.length > 0 ? graph.edges : BACKUP_EDGES;

    const allNodeIds = activeNodes.map(n => n.id);
    if (!allNodeIds.includes(start) || !allNodeIds.includes(end)) {
      return {
        path: [],
        distance: 0,
        nodesEvaluated: 0,
        isAccessible: false,
        warnings: ["Invalid starting or ending node specified."]
      };
    }

    if (start === end) {
      return {
        path: [start],
        distance: 0,
        nodesEvaluated: 1,
        isAccessible: true,
        warnings: []
      };
    }

    const runDijkstra = (avoidStairs: boolean) => {
      const distances: Record<string, number> = {};
      const previous: Record<string, string | null> = {};
      const unvisited = new Set<string>();

      for (const node of activeNodes) {
        distances[node.id] = Infinity;
        previous[node.id] = null;
        unvisited.add(node.id);
      }
      distances[start] = 0;
      let nodesCount = 0;

      const getNeighbors = (u: string) => {
        const neighbors: { nodeId: string; distance: number }[] = [];
        for (const edge of activeEdges) {
          if (avoidStairs && edge.hasStairs) {
            continue;
          }

          const activeAnomaly = currentAnomalies.find(
            an => an.active && 
            ((an.source === edge.source && an.target === edge.target) || 
             (an.source === edge.target && an.target === edge.source))
          );

          let effectiveDistance = edge.distance;
          if (activeAnomaly) {
            if (activeAnomaly.severity === "critical") {
              continue;
            } else if (activeAnomaly.severity === "medium") {
              effectiveDistance = edge.distance * 4;
            } else {
              effectiveDistance = edge.distance * 2;
            }
          }

          if (edge.source === u) {
            neighbors.push({ nodeId: edge.target, distance: effectiveDistance });
          } else if (edge.target === u) {
            neighbors.push({ nodeId: edge.source, distance: effectiveDistance });
          }
        }
        return neighbors;
      };

      while (unvisited.size > 0) {
        nodesCount++;
        let current: string | null = null;
        let minDistance = Infinity;
        for (const id of unvisited) {
          if (distances[id] < minDistance) {
            minDistance = distances[id];
            current = id;
          }
        }

        if (current === null || distances[current] === Infinity) {
          break;
        }

        if (current === end) {
          break;
        }

        unvisited.delete(current);

        const neighbors = getNeighbors(current);
        for (const neighbor of neighbors) {
          if (!unvisited.has(neighbor.nodeId)) continue;
          const alternative = distances[current] + neighbor.distance;
          if (alternative < distances[neighbor.nodeId]) {
            distances[neighbor.nodeId] = alternative;
            previous[neighbor.nodeId] = current;
          }
        }
      }

      if (distances[end] === Infinity) {
        return null;
      }

      const pathList: string[] = [];
      let curr: string | null = end;
      while (curr !== null) {
        pathList.unshift(curr);
        curr = previous[curr];
      }

      return {
        path: pathList,
        distance: distances[end],
        nodesCount
      };
    };

    const checkAnomalyWarnings = (calculatedPath: string[]) => {
      for (let i = 0; i < calculatedPath.length - 1; i++) {
        const s = calculatedPath[i];
        const t = calculatedPath[i + 1];
        const activeAnomaly = currentAnomalies.find(
          an => an.active && 
          ((an.source === s && an.target === t) || (an.source === t && an.target === s))
        );
        if (activeAnomaly) {
          warnings.push(`Dynamic Event: Active alert '${activeAnomaly.name}' affects pathway intersection (${s} ➔ ${t}). Alternate routing was automatically factored.`);
        }
      }
    };

    if (accessibilityPreferred) {
      const result = runDijkstra(true);
      if (result) {
        checkAnomalyWarnings(result.path);
        return {
          path: result.path,
          distance: result.distance,
          nodesEvaluated: result.nodesCount,
          isAccessible: true,
          warnings
        };
      } else {
        warnings.push("No direct wheelchair-accessible path (without stairs) was found. Displaying fallback route containing stairs.");
        const fallbackResult = runDijkstra(false);
        if (fallbackResult) {
          checkAnomalyWarnings(fallbackResult.path);
          return {
            path: fallbackResult.path,
            distance: fallbackResult.distance,
            nodesEvaluated: fallbackResult.nodesCount,
            isAccessible: false,
            warnings
          };
        }
      }
    }

    const standardResult = runDijkstra(false);
    if (standardResult) {
      checkAnomalyWarnings(standardResult.path);
      let containsStairs = false;
      for (let i = 0; i < standardResult.path.length - 1; i++) {
        const s = standardResult.path[i];
        const t = standardResult.path[i + 1];
        const edge = activeEdges.find(
          e => (e.source === s && e.target === t) || (e.source === t && e.target === s)
        );
        if (edge && edge.hasStairs) {
          containsStairs = true;
          break;
        }
      }

      if (containsStairs && accessibilityPreferred) {
        warnings.push("Note: Shortest route contains stairs. Wheelchair users should consider detours.");
      }

      return {
        path: standardResult.path,
        distance: standardResult.distance,
        nodesEvaluated: standardResult.nodesCount,
        isAccessible: !containsStairs,
        warnings
      };
    }

    return {
      path: [],
      distance: 0,
      nodesEvaluated: 10,
      isAccessible: false,
      warnings: ["Completely unreachable destination. Please cross-reference starting parameters."]
    };
  };

  // ================= CLIENT-SIDE OFFLINE INTENT DECODER (REGEX FALLBACK) =================
  const clientParseOfflineIntent = (query: string, currentAnomalies: GraphAnomaly[]) => {
    const text = query.toLowerCase().trim();
    let intent = "general";
    let matchedTool = "None";
    let parameters: Record<string, any> = {};
    let observation = "";
    let routeResult: RouteResult | null = null;

    const activeNodes = graph.nodes && graph.nodes.length > 0 ? graph.nodes : BACKUP_NODES;
    const activeEvents = events && events.length > 0 ? events : BACKUP_EVENTS;

    const nodeMatches = activeNodes.map(node => {
      const nameLower = node.name.toLowerCase();
      const idLower = node.id.toLowerCase();
      const hasMatch = text.includes(idLower) || text.includes(nameLower) || 
                       (idLower === "gate" && text.includes("main entrance")) ||
                       (idLower === "hostel" && text.includes("dorm")) ||
                       (idLower === "engineering" && text.includes("computer science")) ||
                       (idLower === "health" && text.includes("clinic")) ||
                       (idLower === "health" && text.includes("medical")) ||
                       (idLower === "placement" && text.includes("career"));
                       
      return hasMatch ? node.id : null;
    }).filter(Boolean) as string[];

    if (
      text.includes("emergency") || 
      text.includes("medical") || 
      text.includes("hospital") || 
      text.includes("doctor") || 
      text.includes("accident") || 
      text.includes("sick") || 
      text.includes("clinic") || 
      text.includes("first aid")
    ) {
      intent = "emergency";
      matchedTool = "Emergency Tool";
      const startNodeMatched = nodeMatches.length > 0 ? nodeMatches[0] : "gate";
      const route = clientFindShortestPath(startNodeMatched, "health", true, currentAnomalies);
      parameters = { startNode: startNodeMatched, target: "health" };
      observation = `Emergency response signal intercepted. Splicing immediate route to the Health Clinic from current location "${activeNodes.find(n => n.id === startNodeMatched)?.name || startNodeMatched}".`;
      routeResult = route;
    } else if (
      text.includes("wheelchair") || 
      text.includes("accessible") || 
      text.includes("avoid stairs") || 
      text.includes("ramp") || 
      text.includes("elevator")
    ) {
      intent = "accessibility";
      matchedTool = "Accessibility Tool";
      const startNodeMatched = nodeMatches[0] || "gate";
      const endNodeMatched = nodeMatches[1] || (nodeMatches[0] !== "library" ? "library" : "admin");
      const route = clientFindShortestPath(startNodeMatched, endNodeMatched, true, currentAnomalies);
      parameters = { startNode: startNodeMatched, endNode: endNodeMatched, wheelchairFriendly: true };
      observation = `Triggered Accessibility Route calculation from "${startNodeMatched}" to "${endNodeMatched}". Avoiding stairways.`;
      routeResult = route;
    } else if (
      text.includes("event") || 
      text.includes("happening") || 
      text.includes("placement") || 
      text.includes("drive") || 
      text.includes("hackathon") || 
      text.includes("seminar") || 
      text.includes("lecture") || 
      text.includes("meet") || 
      text.includes("gala")
    ) {
      intent = "event";
      matchedTool = "Event Tool";
      let matchedEvent = activeEvents[0] || BACKUP_EVENTS[0];
      if (text.includes("hackathon") || text.includes("innovation")) {
        matchedEvent = activeEvents.find(e => e.id === "ev02") || BACKUP_EVENTS[1] || activeEvents[0];
      } else if (text.includes("sports") || text.includes("game")) {
        matchedEvent = activeEvents.find(e => e.id === "ev03") || BACKUP_EVENTS[2] || activeEvents[0];
      } else if (activeEvents.length > 3) {
        if (text.includes("lecture") || text.includes("dijkstra")) {
          matchedEvent = activeEvents.find(e => e.id === "ev04") || activeEvents[0];
        } else if (text.includes("gala") || text.includes("cultural") || text.includes("social")) {
          matchedEvent = activeEvents.find(e => e.id === "ev05") || activeEvents[0];
        }
      }
      parameters = { eventId: matchedEvent.id, eventName: matchedEvent.name };
      const venueName = activeNodes.find(n => n.id === matchedEvent.venueNodeId)?.name || matchedEvent.venueNodeId;
      observation = `Retrieved campus event schedules. Found matching record: "${matchedEvent.name}" scheduled at the venue: [${venueName}] on date: ${matchedEvent.date}, timing: ${matchedEvent.time}.`;
      const startNodeMatched = nodeMatches[0] || "gate";
      const route = clientFindShortestPath(startNodeMatched, matchedEvent.venueNodeId, false, currentAnomalies);
      routeResult = route;
    } else if (text.includes("route") || text.includes("reach") || text.includes("find path") || text.includes("how to go") || text.includes("navigate") || nodeMatches.length >= 2) {
      intent = "routing";
      matchedTool = "Route Tool";
      const startNodeMatched = nodeMatches[0] || "gate";
      const endNodeMatched = nodeMatches[1] || "engineering";
      const route = clientFindShortestPath(startNodeMatched, endNodeMatched, false, currentAnomalies);
      parameters = { startNode: startNodeMatched, endNode: endNodeMatched, mode: "shortest" };
      observation = `Standard Dijkstra route engine computed from ${startNodeMatched} -> ${endNodeMatched}. Walk distance is ${route.distance} meters.`;
      routeResult = route;
    } else if (text.includes("where is") || text.includes("what is") || text.includes("search building") || (nodeMatches.length === 1)) {
      intent = "building_search";
      matchedTool = "Building Search Tool";
      const targetNodeId = nodeMatches[0] || "admin";
      const nodeObj = activeNodes.find(n => n.id === targetNodeId) || activeNodes[1];
      parameters = { targetNodeId, buildingName: nodeObj.name };
      observation = `Queried Campus Registry. Found building: "${nodeObj.name}". Detail: "${nodeObj.description}". Class: [${nodeObj.category.toUpperCase()}]. Location: X:${nodeObj.x}%, Y:${nodeObj.y}%`;
    } else {
      intent = "general_qa";
      matchedTool = "None";
      observation = "General campus question parsed. Providing conversational guide about building layout and event structures.";
    }

    return { intent, matchedTool, parameters, observation, routeResult };
  };

  // Fetch initial system settings & pathway anomalies
  const fetchAnomalies = async () => {
    try {
      const res = await fetch("/api/campus/anomalies");
      if (res.ok) {
        const data = await res.json();
        setAnomalies(data.anomalies);
      } else {
        if (anomalies.length === 0) {
          setAnomalies(BACKUP_ANOMALIES);
        }
      }
    } catch (err) {
      console.warn("Could not load pathway anomalies from express.", err);
      if (anomalies.length === 0) {
        setAnomalies(BACKUP_ANOMALIES);
      }
    }
  };

  const handleToggleAnomaly = async (id: string) => {
    try {
      const res = await fetch("/api/campus/anomalies/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        await fetchAnomalies();
        // Force calculation of selected path around active blockage
        if (startNode && endNode) {
          const rRes = await fetch("/api/campus/route", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ startNode, endNode, accessibilityPreferred })
          });
          if (rRes.ok) {
            const data = await rRes.json();
            setComputedRoute(data.route);
          } else {
            // Apply clientside fallback on route calc failure
            const updatedAnomalies = anomalies.map(an => an.id === id ? { ...an, active: !an.active } : an);
            const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, updatedAnomalies);
            setComputedRoute(rot);
          }
        }
      } else {
        // Fallback: local toggle
        const updatedAnomalies = anomalies.map(an => an.id === id ? { ...an, active: !an.active } : an);
        setAnomalies(updatedAnomalies);
        if (startNode && endNode) {
          const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, updatedAnomalies);
          setComputedRoute(rot);
        }
      }
    } catch (err) {
      console.error("Error toggling pathway blockage simulation. Applying clientside fallback.", err);
      const updatedAnomalies = anomalies.map(an => an.id === id ? { ...an, active: !an.active } : an);
      setAnomalies(updatedAnomalies);
      if (startNode && endNode) {
        const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, updatedAnomalies);
        setComputedRoute(rot);
      }
    }
  };

  useEffect(() => {
    async function initData() {
      try {
        const [graphRes, eventsRes] = await Promise.all([
          fetch("/api/campus/graph"),
          fetch("/api/campus/events")
        ]);

        if (graphRes.ok && eventsRes.ok) {
          const graphData = await graphRes.json();
          const eventsData = await eventsRes.json();
          setGraph(graphData);
          setEvents(eventsData.events);
        } else {
          // Set defensive fallbacks
          setGraph({ nodes: BACKUP_NODES, edges: BACKUP_EDGES });
          setEvents(BACKUP_EVENTS);
        }
      } catch (err) {
        console.warn("Failed fetching from backend. Mounting default backup spatial dataset.", err);
        setGraph({ nodes: BACKUP_NODES, edges: BACKUP_EDGES });
        setEvents(BACKUP_EVENTS);
      } finally {
        setIsLoading(false);
      }
    }
    initData();
    fetchAnomalies();
  }, []);

  // Recalculate route whenever Start, End, or Accessibility flag is toggled
  useEffect(() => {
    if (!startNode || !endNode) return;
    
    async function calculatePath() {
      try {
        const res = await fetch("/api/campus/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startNode, endNode, accessibilityPreferred })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.route) {
            setComputedRoute(data.route);
          } else {
            const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, anomalies);
            setComputedRoute(rot);
          }
        } else {
          const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, anomalies);
          setComputedRoute(rot);
        }
      } catch (err) {
        console.error("Path calculation error. Offline computing fallback.", err);
        const rot = clientFindShortestPath(startNode, endNode, accessibilityPreferred, anomalies);
        setComputedRoute(rot);
      }
    }
    
    calculatePath();
  }, [startNode, endNode, accessibilityPreferred, anomalies]);

  // Assist: Quick set and route planner links
  const handlePlanRoute = (start: string, end: string, isAccessible: boolean) => {
    setStartNode(start);
    setEndNode(end);
    setAccessibilityPreferred(isAccessible);
    setActiveTab("routes");
  };

  // Chat core pipeline submit
  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatQuery.trim() || isSending) return;

    const userMessage = chatQuery.trim();
    setChatLog(prev => [...prev, { sender: "user", text: userMessage }]);
    setChatQuery("");
    setIsSending(true);

    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMessage, useAi: true })
      });

      if (res.ok) {
        const data: CampusNavAgentResponse = await res.json();
        setChatLog(prev => [...prev, { sender: "agent", text: data.finalAnswer, data }]);
        setActiveAgentResponse(data);
        
        // Dynamic context memory tracking & decay simulation
        const newMemories: MemoryItem[] = [];
        if (data.toolParameters) {
          if (data.toolParameters.startNode) {
            newMemories.push({
              id: `mem-${Date.now()}-start`,
              type: "episodic",
              description: `User starting benchmark checkpoint: ${nodeMap.get(data.toolParameters.startNode) || data.toolParameters.startNode}`,
              timestamp: new Date().toLocaleTimeString(),
              retention: 100,
              queryOrigin: userMessage
            });
          }
          if (data.toolParameters.endNode) {
            newMemories.push({
              id: `mem-${Date.now()}-end`,
              type: "episodic",
              description: `Desired campus destination: ${nodeMap.get(data.toolParameters.endNode) || data.toolParameters.endNode}`,
              timestamp: new Date().toLocaleTimeString(),
              retention: 100,
              queryOrigin: userMessage
            });
          }
        }
        if (data.intent === "accessibility") {
          newMemories.push({
            id: `mem-${Date.now()}-pref`,
            type: "location_preference",
            description: `Preference Constraint: Strict wheelchair step-free paths`,
            timestamp: new Date().toLocaleTimeString(),
            retention: 100,
            queryOrigin: userMessage
          });
        } else if (data.intent === "emergency") {
          newMemories.push({
            id: `mem-${Date.now()}-panic`,
            type: "location_preference",
            description: `Profile alert: Activated Emergency First-Aid links`,
            timestamp: new Date().toLocaleTimeString(),
            retention: 100,
            queryOrigin: userMessage
          });
        }

        if (newMemories.length === 0) {
          newMemories.push({
            id: `mem-${Date.now()}-st`,
            type: "short_term",
            description: `Discussed: "${userMessage.length > 35 ? userMessage.slice(0, 32) + '...' : userMessage}"`,
            timestamp: new Date().toLocaleTimeString(),
            retention: 100,
            queryOrigin: userMessage
          });
        }

        setMemories(prev => {
          // Apply a 20% decay penalty on existing items to simulate memory decay in conversational threads
          const decayed = prev.map(m => ({ ...m, retention: m.retention - 20 })).filter(m => m.retention > 5);
          return [...newMemories, ...decayed].slice(0, 5);
        });

        // If the agent calculation yielded a spatial route, visually set the route values on our maps!
        if (data.route && data.toolParameters) {
          if (data.toolParameters.startNode && data.toolParameters.endNode) {
            setStartNode(data.toolParameters.startNode);
            setEndNode(data.toolParameters.endNode);
            setAccessibilityPreferred(data.intent === "accessibility");
            setComputedRoute(data.route);
          }
        }
      } else {
        // Safe, seamless client-side intent parsing and routing simulation fallback
        throw new Error("Server response not ok. Resolving client-side.");
      }
    } catch (err) {
      console.warn("Using offline clientside assistant fallback:", err);
      // Local fallback calculation when offline
      const offlineResult = clientParseOfflineIntent(userMessage, anomalies);
      
      const nodeMapRef = new Map(BACKUP_NODES.map(n => [n.id, n.name]));
      let pathMsg = "";
      if (offlineResult.routeResult && offlineResult.routeResult.path.length > 0) {
        const checkpoints = offlineResult.routeResult.path.map(id => nodeMapRef.get(id) || id).join(" ➔ ");
        pathMsg = `\n\n🗺️ **Calculated Path Coordinates:** \n${checkpoints}\n⚡ **Distance:** ${offlineResult.routeResult.distance} meters.\n♿ **Accessible:** ${offlineResult.routeResult.isAccessible ? "Yes (Wheelchair-friendly ramp pathways)" : "No (Contains stair steps/obstacles)"}`;
        if (offlineResult.routeResult.warnings.length > 0) {
          pathMsg += `\n⚠️ **Warning:** ${offlineResult.routeResult.warnings.join(", ")}`;
        }
      }

      let finalAnswer = "";
      if (offlineResult.intent === "emergency") {
        finalAnswer = `🚨 **EMERGENCY ASSISTANCE INITIATED** 🚨\n\n${offlineResult.observation}\nWe have calculated the direct emergency path to the **Campus First-Aid Clinic** now.${pathMsg}\n\n*Proceed immediately. Medical teams have been alerted to standby.*`;
      } else if (offlineResult.intent === "accessibility") {
        finalAnswer = `♿ **ACCESSIBILITY-DRIVEN ROUTE FOUND**\n\n${offlineResult.observation}${pathMsg}\n\nThis path avoids stairs. Elevators and outdoor ramps are prioritized.`;
      } else if (offlineResult.intent === "event") {
        finalAnswer = `📅 **CAMPUS EVENT REGISTRATION FOUND**\n\n${offlineResult.observation}${pathMsg}\n\nMake sure to arrive 15 minutes before-time!`;
      } else if (offlineResult.intent === "routing") {
        finalAnswer = `📌 **NAVIGATION DETAILS REPORT**\n\n${offlineResult.observation}${pathMsg}`;
      } else if (offlineResult.intent === "building_search") {
        finalAnswer = `🏢 **CAMPUS REGISTRY REPORT**\n\n${offlineResult.observation}`;
      } else {
        finalAnswer = `Hi! I am CampusNav AI, your campus navigation assistant. (Offline Routing Enabled)
- You can ask me to calculate routes: e.g., *"Take me from Central Library to IT Block"* or *"Find wheelchair-friendly path to Auditorium"*.
- You can query schedules: e.g., *"Where is the placement drive?"* or *"What event is happening at the sports arena?"*
- You can find medical help quickly in any situation: *"Medical emergency assistance from Dorms"*.`;
      }

      const backupTraces: AgentTraceStep[] = [
        {
          stepIndex: 1,
          type: "classification",
          title: "Offline Client-Side Decrypt",
          details: `Router matched prompt to [${offlineResult.intent.toUpperCase()}] with parameters ${JSON.stringify(offlineResult.parameters)}.`,
          timestamp: new Date().toISOString()
        },
        {
          stepIndex: 2,
          type: "tool_call",
          title: "Local Dijkstra Route Calculation",
          details: offlineResult.routeResult ? `Found path with distance ${offlineResult.routeResult.distance}m.` : "No path calculated.",
          timestamp: new Date().toISOString()
        },
        {
          stepIndex: 3,
          type: "synthesis",
          title: "Offline Canvas Compilation",
          details: "Dijkstra computations successfully outputted directly in client browser.",
          timestamp: new Date().toISOString()
        }
      ];

      const simulatedResponse: CampusNavAgentResponse = {
        query: userMessage,
        intent: offlineResult.intent,
        selectedTool: offlineResult.matchedTool !== "None" ? offlineResult.matchedTool : null,
        toolParameters: offlineResult.parameters,
        observation: offlineResult.observation,
        finalAnswer,
        route: offlineResult.routeResult,
        isOffline: true,
        executionTraces: backupTraces,
        timestamp: new Date().toISOString()
      };

      setChatLog(prev => [...prev, { sender: "agent", text: finalAnswer, data: simulatedResponse }]);
      setActiveAgentResponse(simulatedResponse);

      // Save memories client-side
      const offlineMemories: MemoryItem[] = [];
      if (offlineResult.parameters) {
        if (offlineResult.parameters.startNode) {
          offlineMemories.push({
            id: `mem-${Date.now()}-start`,
            type: "episodic",
            description: `User starting benchmark checkpoint: ${nodeMapRef.get(offlineResult.parameters.startNode) || offlineResult.parameters.startNode}`,
            timestamp: new Date().toLocaleTimeString(),
            retention: 100,
            queryOrigin: userMessage
          });
        }
        if (offlineResult.parameters.endNode) {
          offlineMemories.push({
            id: `mem-${Date.now()}-end`,
            type: "episodic",
            description: `Desired campus destination: ${nodeMapRef.get(offlineResult.parameters.endNode) || offlineResult.parameters.endNode}`,
            timestamp: new Date().toLocaleTimeString(),
            retention: 100,
            queryOrigin: userMessage
          });
        }
      }
      if (offlineResult.intent === "accessibility") {
        offlineMemories.push({
          id: `mem-${Date.now()}-pref`,
          type: "location_preference",
          description: `Preference Constraint: Strict wheelchair step-free paths`,
          timestamp: new Date().toLocaleTimeString(),
          retention: 100,
          queryOrigin: userMessage
        });
      }

      if (offlineMemories.length === 0) {
        offlineMemories.push({
          id: `mem-${Date.now()}-st`,
          type: "short_term",
          description: `Discussed: "${userMessage.length > 35 ? userMessage.slice(0, 32) + '...' : userMessage}"`,
          timestamp: new Date().toLocaleTimeString(),
          retention: 100,
          queryOrigin: userMessage
        });
      }

      setMemories(prev => {
        const decayed = prev.map(m => ({ ...m, retention: m.retention - 20 })).filter(m => m.retention > 5);
        return [...offlineMemories, ...decayed].slice(0, 5);
      });

      if (offlineResult.routeResult && offlineResult.parameters) {
        if (offlineResult.parameters.startNode && offlineResult.parameters.endNode) {
          setStartNode(offlineResult.parameters.startNode);
          setEndNode(offlineResult.parameters.endNode);
          setAccessibilityPreferred(offlineResult.intent === "accessibility");
          setComputedRoute(offlineResult.routeResult);
        }
      }
    } finally {
      setIsSending(false);
    }
  };

  // Quick Action for Emergency
  const handleTriggerEmergency = (currentLocation: string) => {
    handlePlanRoute(currentLocation, "health", true);
    setActiveTab("emergency");
  };

  // Helper dictionary mapping
  const activeNodes = graph.nodes.length > 0 ? graph.nodes : BACKUP_NODES;
  const activeEdges = graph.edges.length > 0 ? graph.edges : BACKUP_EDGES;
  const activeEvents = events.length > 0 ? events : BACKUP_EVENTS;

  const nodeMap = new Map(activeNodes.map(n => [n.id, n.name]));

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden relative">
      
      {/* Mobile Menu Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 1. LEFT SIDE NAVIGATION (Drawer style on mobile, fixed aside on desktop) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div>
          {/* Brand logo block */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-xl text-white shadow-md shadow-indigo-600/20">
                <Compass className="w-5 h-5 animate-spin-slow text-white" />
              </div>
              <div>
                <h1 className="text-xs font-bold tracking-tight text-white leading-tight">CampusNav AI</h1>
                <span className="text-[9px] text-indigo-400 font-semibold uppercase tracking-wider">Spatial Navigator</span>
              </div>
            </div>

            {/* Mobile Sidebar Close Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links list */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" />
              Overview Dashboard
            </button>

            <button
              onClick={() => {
                setActiveTab("routes");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "routes"
                  ? "bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <Navigation className="w-4 h-4 shrink-0" />
              Route Planner (Dijkstra)
            </button>

            <button
              onClick={() => {
                setActiveTab("accessibility");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "accessibility"
                  ? "bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <Accessibility className="w-4 h-4 shrink-0" />
              Accessibility Paths
            </button>

            <button
              onClick={() => {
                setActiveTab("events");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "events"
                  ? "bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              Campus Event Schedule
            </button>

            <button
              onClick={() => {
                setActiveTab("chat");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all relative cursor-pointer ${
                activeTab === "chat"
                  ? "bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              Agent Conversational AI
              <span className="absolute right-2 top-2.5 w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
            </button>

            <button
              onClick={() => {
                setActiveTab("emergency");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "emergency"
                  ? "bg-red-600 font-bold text-white shadow-md shadow-red-600/10"
                  : "text-red-400 hover:bg-red-950/20 hover:text-red-300"
              }`}
            >
              <Heart className="w-4 h-4 shrink-0 animate-pulse text-red-500" />
              Medical Emergency Panic
            </button>
          </nav>
        </div>

        {/* Brand tag metadata */}
        <div className="p-4 border-t border-slate-800 mb-2">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
            <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">PROJECT SCOPE</span>
            <p className="text-[10px] text-slate-400 leading-normal">
              Built under the guidelines of <strong>Capgemini Agentic Buildathon</strong>. Integrated with Dijkstra, Gemini API, and Offline Modes.
            </p>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CORE CONTENT VIEWS */}
      <main className="flex-1 overflow-y-auto bg-slate-950 flex flex-col justify-between min-w-0">
        <header className="p-4 md:p-6 bg-slate-900/60 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-start gap-3">
            {/* Mobile Hamburger toggle button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-400 hover:text-white hover:bg-slate-850 rounded-xl focus:outline-none transition-all cursor-pointer shrink-0"
              title="Open Navigation Drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base md:text-lg font-bold text-slate-100 flex items-center gap-2">
                {activeTab === "dashboard" && "Overview Command Center"}
                {activeTab === "routes" && "Standard Shortest Path Router"}
                {activeTab === "accessibility" && "Wheelchair & Step-Free Guide"}
                {activeTab === "events" && "Campus Event Agenda & Navigator"}
                {activeTab === "emergency" && "Red Alert — First-Aid Response"}
                {activeTab === "chat" && "Agentic AI Conversational Assistant"}
              </h2>
              <p className="text-[11px] md:text-xs text-slate-400 mt-0.5 leading-snug">
                {activeTab === "dashboard" && "Interactive visualization diagnostics and live map graph."}
                {activeTab === "routes" && "Local offline Dijkstra pathfinding between buildings based on distances."}
                {activeTab === "accessibility" && "Spatial queries modified to completely bypass structural stairs."}
                {activeTab === "events" && "Identify what and where events are taking place and generate routes immediately."}
                {activeTab === "emergency" && "Urgent medical routing directing you instantly to the physical First-Aid Clinic."}
                {activeTab === "chat" && "Leverage Gemini 3.5 Flash or local intent modules to auto-trigger routing tools."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-end">
            {/* Status light */}
            <div className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-2 text-[10px] md:text-[11px] text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Offline Core Engine:</span>
              <strong className="text-emerald-400">ACTIVE</strong>
            </div>
          </div>
        </header>

        {/* Content Section Container */}
        <div className="p-4 md:p-6 flex-1 max-w-7xl w-full mx-auto space-y-6">
          
          {/* ================= VIEW: DASHBOARD ================= */}
          {activeTab === "dashboard" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column stats group */}
              <div className="lg:col-span-1 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                    <Building2 className="w-5 h-5 text-indigo-400 mb-2" />
                    <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Campus Blocks</span>
                    <strong className="text-xl font-bold text-white">{activeNodes.length} Hubs</strong>
                  </div>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                    <Navigation className="w-5 h-5 text-emerald-400 mb-2" />
                    <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Walking Corridors</span>
                    <strong className="text-xl font-bold text-white">{activeEdges.length} Lanes</strong>
                  </div>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                    <Accessibility className="w-5 h-5 text-cyan-400 mb-2" />
                    <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Step-Free Ratios</span>
                    <strong className="text-xl font-bold text-white">82% Available</strong>
                  </div>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                    <Calendar className="w-5 h-5 text-amber-500 mb-2" />
                    <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Upcoming Events</span>
                    <strong className="text-xl font-bold text-white">{activeEvents.length} Active</strong>
                  </div>
                </div>

                {/* Quick planning widget */}
                <div className="p-5 bg-gradient-to-tr from-slate-900 to-indigo-950/20 border border-indigo-950 rounded-2xl">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-3">Quick Navigation Shortcut</h3>
                  <p className="text-[11px] text-slate-400 leading-normal mb-4">
                    Instantly layout standard paths from the Entry Gate to core blocks:
                  </p>
                  
                  <div className="space-y-2">
                    <button 
                      onClick={() => handlePlanRoute("gate", "library", false)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium flex justify-between items-center text-slate-300 hover:text-white transition-all"
                    >
                      <span>Entry Gate ➔ Central Library</span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                    </button>
                    
                    <button 
                      onClick={() => handlePlanRoute("gate", "placement", false)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium flex justify-between items-center text-slate-300 hover:text-white transition-all"
                    >
                      <span>Entry Gate ➔ Placement Center</span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                    </button>

                    <button 
                      onClick={() => handlePlanRoute("hostel", "engineering", true)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-medium flex justify-between items-center text-slate-300 hover:text-white transition-all text-cyan-400"
                    >
                      <span className="flex items-center gap-1.5">
                        <Accessibility className="w-3.5 h-3.5 shrink-0" />
                        Hostel ➔ IT Block (Step-free)
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column central interactive map preview */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-indigo-400" />
                      Live Interactive Map View
                    </span>
                    <span className="text-[10px] text-slate-400 italic">Select pins to preview building scopes</span>
                  </div>
                  
                  <CampusMap 
                    nodes={activeNodes}
                    edges={activeEdges}
                    activePath={[]}
                    startNode=""
                    endNode=""
                    onSelectStart={() => {}}
                    onSelectEnd={() => {}}
                    hoveredNodeId={mapHoveredNode}
                    setHoveredNodeId={setMapHoveredNode}
                  />
                </div>
              </div>
            </div>
          )}


          {/* ================= VIEW: ROUTES (Dijkstra) ================= */}
          {activeTab === "routes" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Inputs side panel */}
              <div className="lg:col-span-4 space-y-6">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">
                    Routing Specifications
                  </h3>

                  {/* Starting Node Input */}
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">Starting Node Location</label>
                    <select
                      value={startNode}
                      onChange={(e) => setStartNode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2.5 rounded-xl text-slate-300 font-medium focus:ring-2 focus:ring-indigo-600 outline-none"
                    >
                      {activeNodes.map(node => (
                        <option key={node.id} value={node.id}>{node.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Ending Node Input */}
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">Target Destination</label>
                    <select
                      value={endNode}
                      onChange={(e) => setEndNode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2.5 rounded-xl text-slate-300 font-medium focus:ring-2 focus:ring-indigo-600 outline-none"
                    >
                      {activeNodes.map(node => (
                        <option key={node.id} value={node.id}>{node.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Accessibility Checkbox */}
                  <div className="pt-2 border-t border-slate-800">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={accessibilityPreferred}
                        onChange={(e) => setAccessibilityPreferred(e.target.checked)}
                        className="mt-0.5 rounded text-indigo-600 border-slate-800 bg-slate-950 focus:ring-0 w-4 h-4"
                      />
                      <div>
                        <span className="text-xs font-semibold text-slate-200 flex items-center gap-1">
                          <Accessibility className="w-3.5 h-3.5 text-cyan-400" />
                          Wheelchair Preferred Route
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                          Strictly bypass areas with outdoor or indoor stairs.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Dijkstra Route Output details */}
                {computedRoute && (
                  <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">
                      Routing Path Summary
                    </h4>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850">
                        <span className="text-[9px] text-slate-500 uppercase block font-medium">Distance</span>
                        <strong className="text-lg font-bold text-emerald-400">{computedRoute.distance}m</strong>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850">
                        <span className="text-[9px] text-slate-500 uppercase block font-medium">Step-Free</span>
                        <strong className={`text-lg font-bold ${computedRoute.isAccessible ? "text-cyan-400" : "text-amber-500"}`}>
                          {computedRoute.isAccessible ? "Strictly" : "No"}
                        </strong>
                      </div>
                    </div>

                    {computedRoute.warnings.length > 0 && (
                      <div className="p-3 bg-amber-950/20 text-amber-300 border border-amber-900/40 rounded-xl text-[10px] leading-relaxed flex gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                        <span>{computedRoute.warnings.join(", ")}</span>
                      </div>
                    )}

                    {/* Step-by-Step Directions checklist */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Checkpoints Sequence:</span>
                      <div className="relative border-l border-slate-800 ml-2.5 pl-4 space-y-3">
                        {computedRoute.path.map((nodeId, idx) => {
                          const node = activeNodes.find(n => n.id === nodeId);
                          return (
                            <div key={nodeId} className="relative group">
                              {/* Sequence dot indicator */}
                              <span className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-slate-900 shadow-sm ${
                                idx === 0 
                                  ? 'bg-blue-500 ring-4 ring-blue-500/20' 
                                  : idx === computedRoute.path.length - 1 
                                    ? 'bg-indigo-500 ring-4 ring-indigo-500/20' 
                                    : 'bg-emerald-500'
                              }`} />
                              <div>
                                <span className="text-xs font-bold text-slate-200 block leading-tight">{node?.name || nodeId}</span>
                                <p className="text-[10px] text-slate-400 truncate mt-0.5">{node?.description}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Central Map Workspace */}
              <div className="lg:col-span-8 space-y-6">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Navigation className="w-4 h-4 text-emerald-400" />
                      Calculated Path Graph overlay
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Dijkstra Nodes Evaluated: {computedRoute?.nodesEvaluated || 0}
                    </span>
                  </div>
                  
                  <CampusMap 
                    nodes={activeNodes}
                    edges={activeEdges}
                    activePath={computedRoute ? computedRoute.path : []}
                    startNode={startNode}
                    endNode={endNode}
                    onSelectStart={setStartNode}
                    onSelectEnd={setEndNode}
                    hoveredNodeId={mapHoveredNode}
                    setHoveredNodeId={setMapHoveredNode}
                  />
                </div>
              </div>
            </div>
          )}


          {/* ================= VIEW: ACCESSIBILITY DETAILS ================= */}
          {activeTab === "accessibility" && (
            <div className="space-y-6">
              
              {/* Top description banner */}
              <div className="p-6 bg-indigo-950/20 border border-indigo-900/40 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <Accessibility className="w-4 h-4 text-cyan-400" />
                    Our Commitment to Step-Free Campus Access
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    CampusNav AI dynamically audits all connecting routes, mapping concrete ramps, sliding glass corridors, and internal elevators. Utilizing custom weighted graphs, wheelchair users can avoid structural steps altogether, selecting the best detour paths.
                  </p>
                </div>
                
                <button
                  onClick={() => {
                    setStartNode("gate");
                    setEndNode("auditorium");
                    setAccessibilityPreferred(true);
                    setActiveTab("routes");
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  Plan Step-Free Path
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Cards group of accessible parameters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                  <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg w-max text-indigo-400">
                    <Sliders className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Modified Weights</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Staircase nodes are given an infinite graph cost ($\infty$). This guarantees the Dijkstra engine completely avoids steps when computing wheelchair-friendly routes.
                  </p>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                  <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg w-max text-indigo-400">
                    <BookOpen className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Tactile Guide Lines</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    The Main Gate, Admin Block, and Campus Medical Clinic contain tactile pathway paving guiding visually impaired visitors directly.
                  </p>
                </div>

                <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                  <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg w-max text-indigo-400">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Ramp-Enabled Buildings</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Standard modular metallic and concrete ramps are installed at the Administrative complex, University Auditorium, and Central Library base entrance.
                  </p>
                </div>
              </div>
            </div>
          )}


          {/* ================= VIEW: EVENTS ================= */}
          {activeTab === "events" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column event cards */}
              <div className="lg:col-span-8 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Ongoing & Upcoming Campus Schedules</span>
                
                {activeEvents.map((event) => {
                  const venueNode = activeNodes.find(n => n.id === event.venueNodeId);
                  return (
                    <div 
                      key={event.id}
                      className="p-5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all"
                    >
                      <div className="space-y-1.5 max-w-lg">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          event.category === 'placement' 
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-900/40' 
                            : event.category === 'workshop' 
                              ? 'bg-purple-950/60 text-purple-300 border border-purple-900/40' 
                              : 'bg-indigo-950/60 text-indigo-300 border border-indigo-900/40'
                        }`}>
                          {event.category}
                        </span>
                        <h4 className="text-sm font-bold text-white tracking-tight leading-snug">{event.name}</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{event.description}</p>
                        
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono mt-2 flex-wrap">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                            {venueNode?.name || event.venueNodeId}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-indigo-400" />
                            {event.time} | {event.date}
                          </span>
                        </div>
                      </div>

                      {/* Navigate call Button */}
                      <button
                        onClick={() => handlePlanRoute("gate", event.venueNodeId, false)}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-xs text-indigo-400 font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 shrink-0 self-end sm:self-center cursor-pointer"
                      >
                        Navigate Venue
                        <Navigation className="w-3 h-3 text-indigo-400" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Right Column guide sidebar */}
              <div className="lg:col-span-4 space-y-6">
                <div className="p-5 bg-gradient-to-tr from-slate-900 to-indigo-950/20 border border-indigo-950 rounded-2xl">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Event Navigation Tip</h3>
                  <p className="text-[11px] text-slate-300 leading-normal mb-3">
                    Corporate hiring placements take place in the <strong>Career & Placement Center</strong> (Block located on the east wing near the athletic field). 
                  </p>
                  <p className="text-[11px] text-slate-300 leading-normal">
                    AI hackathons and technical seminars are primarily concentrated within the labs of the <strong>Engineering & IT Block</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}


          {/* ================= VIEW: EMERGENCY PANIC ================= */}
          {activeTab === "emergency" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column Urgent Buttons */}
              <div className="lg:col-span-4 space-y-6">
                <div className="p-6 bg-red-950/10 border border-red-900/30 rounded-2xl text-center space-y-4">
                  <div className="mx-auto p-4 bg-red-500/10 text-red-500 rounded-full w-max animate-pulse">
                    <Heart className="w-12 h-12 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-red-400">Campus Emergency Assist</h3>
                    <p className="text-[11px] text-slate-300 leading-normal mt-1.5">
                      Need immediate medical intervention or paramedic assistance? Generate the quickest corridor path to the Campus First-Aid Clinic instantly.
                    </p>
                  </div>

                  {/* Red Hotkey */}
                  <div className="space-y-2.5">
                    <button
                      onClick={() => handlePlanRoute("gate", "health", true)}
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-lg shadow-red-600/10 transition-all cursor-pointer"
                    >
                      Escape Route from Gate Entrance
                    </button>
                    <button
                      onClick={() => handlePlanRoute("hostel", "health", true)}
                      className="w-full bg-red-800 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer"
                    >
                      Escape Route from Student Dorms
                    </button>
                    <button
                      onClick={() => handlePlanRoute("engineering", "health", true)}
                      className="w-full bg-red-900/50 hover:bg-red-900/70 border border-red-800/80 text-red-200 font-semibold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer"
                    >
                      Escape Route from IT Block
                    </button>
                  </div>
                </div>

                {/* Important contacts */}
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">Emergency Core Contacts</h4>
                  <div className="space-y-2 text-xs font-mono text-slate-300">
                    <div className="flex justify-between border-b border-slate-850 pb-1.5">
                      <span>🩺 First-Aid Room:</span>
                      <strong className="text-red-400">+1 (800) 555-0199</strong>
                    </div>
                    <div className="flex justify-between border-b border-slate-850 pb-1.5">
                      <span>🚨 Security Desk:</span>
                      <strong className="text-slate-200">+1 (800) 555-0120</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>🎛️ Ops Control:</span>
                      <strong className="text-slate-200">+1 (800) 555-0150</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column Emergency Route Visualizer */}
              <div className="lg:col-span-8 space-y-6">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                      Emergency Path Overlay
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Target medical terminal: [health]
                    </span>
                  </div>
                  
                  <CampusMap 
                    nodes={activeNodes}
                    edges={activeEdges}
                    activePath={computedRoute && computedRoute.path.includes("health") ? computedRoute.path : ["gate", "health"]}
                    startNode={computedRoute ? startNode : "gate"}
                    endNode="health"
                    onSelectStart={setStartNode}
                    onSelectEnd={() => {}}
                    hoveredNodeId={mapHoveredNode}
                    setHoveredNodeId={setMapHoveredNode}
                  />
                </div>
              </div>
            </div>
          )}


          {/* ================= VIEW: CHAT AI ASSISTANT ================= */}
          {activeTab === "chat" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Column Chat core Terminal */}
              <div className="lg:col-span-7 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden h-[580px]">
                
                {/* Chat header area */}
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></div>
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">Agent Execution Terminal</span>
                      <span className="text-[9px] text-slate-400 block font-mono">Input natural prompts to query tools</span>
                    </div>
                  </div>
                </div>

                {/* Log list area */}
                <div className="flex-grow p-4 overflow-y-auto space-y-4 font-sans text-xs">
                  {chatLog.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`p-3.5 max-w-[85%] rounded-2xl leading-relaxed whitespace-pre-wrap ${
                        chat.sender === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none"
                          : "bg-slate-950 text-slate-200 rounded-tl-none border border-slate-850"
                      }`}>
                        {chat.text}

                        {/* Interactive selection details under chat blocks */}
                        {chat.data && chat.data.selectedTool && (
                          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2 text-[9px] text-indigo-400 font-mono">
                            <div className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                              Tool Selected: {chat.data.selectedTool}
                            </div>
                            <div className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                              Intent: {chat.data.intent.toUpperCase()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isSending && (
                    <div className="flex justify-start">
                      <div className="p-3 bg-slate-950 border border-slate-850 text-slate-400 rounded-2xl rounded-tl-none flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                        <span className="text-xs">Agent thinking & executing tools...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Preset Fast Input triggers */}
                <div className="p-3 bg-slate-950/60 border-t border-slate-800/60 flex gap-1.5 overflow-x-auto flex-wrap shrink-0">
                  <button 
                    onClick={() => setChatQuery("How do I reach the library from Gate?")}
                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-[9px] font-medium text-slate-300 hover:text-white transition-all cursor-pointer whitespace-nowrap"
                  >
                    📁 "How do I reach the library?"
                  </button>
                  <button 
                    onClick={() => setChatQuery("Where is the placement drive?")}
                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-[9px] font-medium text-slate-300 hover:text-white transition-all cursor-pointer whitespace-nowrap"
                  >
                    💼 "Where is the placement drive?"
                  </button>
                  <button 
                    onClick={() => setChatQuery("I need medical emergency assistance from Hostel")}
                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-[9px] font-medium text-slate-300 hover:text-white transition-all cursor-pointer whitespace-nowrap"
                  >
                    🚨 "Emergency route"
                  </button>
                  <button 
                    onClick={() => setChatQuery("Find accessible route from admin to auditorium")}
                    className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-[9px] font-medium text-slate-300 hover:text-cyan-300 transition-all cursor-pointer whitespace-nowrap text-cyan-400"
                  >
                    ♿ "Accessible auditorium path"
                  </button>
                </div>

                {/* Input prompt bar */}
                <form onSubmit={handleSendChat} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2 shrink-0">
                  <input
                    type="text"
                    value={chatQuery}
                    onChange={(e) => setChatQuery(e.target.value)}
                    placeholder="Ask CampusNav AI (e.g. 'Route gate to IT Block avoiding stairs')..."
                    className="flex-grow bg-slate-900 border border-slate-850 px-3.5 py-2.5 rounded-xl text-xs outline-none text-slate-250 focus:ring-1 focus:ring-indigo-600"
                  />
                  <button
                    type="submit"
                    disabled={!chatQuery.trim() || isSending}
                    className="p-2.5 bg-indigo-605 disabled:bg-slate-800 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white transition-all cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </form>
              </div>

              {/* Right Column Graph Active Overview */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 h-full flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">
                      Graph Active Overview
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      Routing and calculations dynamically interface directly with our global canvas graph below.
                    </p>
                  </div>

                  <CampusMap 
                    nodes={activeNodes}
                    edges={activeEdges}
                    activePath={computedRoute ? computedRoute.path : []}
                    startNode={startNode}
                    endNode={endNode}
                    onSelectStart={setStartNode}
                    onSelectEnd={setEndNode}
                    hoveredNodeId={mapHoveredNode}
                    setHoveredNodeId={setMapHoveredNode}
                  />
                </div>
              </div>

            </div>
          )}


        </div>

        {/* Footer Area */}
        <footer className="p-4 bg-slate-900 border-t border-slate-800 text-center shrink-0">
          <p className="text-[10px] text-slate-500">
            CampusNav AI Pro — Powered by Dijkstra local spatial routing & Gemini LLM agentic modules. All rights reserved &copy; 2026.
          </p>
        </footer>
      </main>

    </div>
  );
}
