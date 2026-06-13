/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Campus Map Graph Types
export interface CampusNode {
  id: string;
  name: string;
  description: string;
  category: "academic" | "administrative" | "residential" | "facility" | "food" | "medical" | "sports";
  x: number; // percentage coordinate on card (0-100)
  y: number; // percentage coordinate on card (0-100)
}

export interface CampusEdge {
  source: string;
  target: string;
  distance: number; // in meters
  hasStairs: boolean;
  hasRamp: boolean;
  hasElevator: boolean;
  description: string;
}

export interface CampusEvent {
  id: string;
  name: string;
  description: string;
  venueNodeId: string;
  time: string;
  date: string;
  category: "placement" | "academic" | "social" | "sports" | "workshop";
}

// Dijkstra Pathfinding Results
export interface RouteResult {
  path: string[]; // Node IDs in sequence
  distance: number; // total meters
  nodesEvaluated: number;
  isAccessible: boolean;
  warnings: string[];
}

// Agentic AI Tool Interface
export interface AgentTool {
  name: string;
  description: string;
  parameters: {
    [key: string]: {
      type: "string" | "boolean" | "number";
      description: string;
      required: boolean;
    };
  };
}

// Agent Execution Traces
export interface AgentTraceStep {
  stepIndex: number;
  type: "classification" | "tool_call" | "observation" | "synthesis" | "error";
  title: string;
  details: string;
  timestamp: string;
  meta?: any;
}

// Core Interaction Response
export interface CampusNavAgentResponse {
  query: string;
  intent: string;
  selectedTool: string | null;
  toolParameters: Record<string, any> | null;
  observation: string;
  finalAnswer: string;
  route: RouteResult | null;
  isOffline: boolean;
  executionTraces: AgentTraceStep[];
  timestamp: string;
}

// Agentic Memory Management
export interface MemoryItem {
  id: string;
  type: "short_term" | "episodic" | "location_preference";
  description: string;
  timestamp: string;
  retention: number; // 0 to 100% representing decay
  queryOrigin: string;
}

// Pathway Anomaly Mock Injection
export interface GraphAnomaly {
  id: string;
  source: string;
  target: string;
  type: "stair_repair" | "landslide" | "elevator_outage" | "general_blockage";
  name: string;
  severity: "low" | "medium" | "critical";
  active: boolean;
  message: string;
}

