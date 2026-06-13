/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Network, 
  Layers, 
  Cpu, 
  Database, 
  Terminal, 
  Bell, 
  Activity, 
  Workflow,
  Sparkles,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ArchitectureDiagramProps {
  activeStep: string | null; // e.g., "classify", "select", "execute", "memory", "response"
}

export default function ArchitectureDiagram({ activeStep }: ArchitectureDiagramProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const nodes = [
    {
      id: "ingress",
      title: "User Ingress API Portal",
      desc: "Serves port 3000 hosting physical express handlers. Translates incoming client JSON payload payloads safely.",
      icon: Network,
      color: "border-blue-500 text-blue-500 bg-blue-50",
      glowColor: "shadow-blue-500/30",
      x: "10%",
      y: "14%",
      code: "app.post('/api/agent/run', async (req, res) => { ... })"
    },
    {
      id: "router",
      title: "Intent Classifier Layer",
      desc: "Routes queries into either the server-side Gemini 3.5 API or the offline deterministic regex pattern engine.",
      icon: Layers,
      color: "border-purple-500 text-purple-500 bg-purple-50",
      glowColor: "shadow-purple-500/30",
      tag: "Dual-Engine Router",
      x: "40%",
      y: "14%",
      code: "classifyIntent(query, useAi): Promise<IntentResult>"
    },
    {
      id: "toolbox",
      title: "Tool Selection Registry",
      desc: "Matches categories, evaluates entity criteria, maps variable inputs, and binds parameter schemas automatically.",
      icon: Cpu,
      color: "border-indigo-500 text-indigo-500 bg-indigo-50",
      glowColor: "shadow-indigo-500/30",
      tag: "Registry & Parameter Binder",
      x: "70%",
      y: "14%",
      code: "selectToolForIntent(intentResult, query): ToolSelectionResult"
    },
    {
      id: "orchestrator",
      title: "Agent Loop Controller",
      desc: "Runs the Think-Act-Observe-Output loop. Standardized state coordinator executing commands under sandbox boundaries.",
      icon: Workflow,
      color: "border-cyan-500 text-cyan-500 bg-cyan-50",
      glowColor: "shadow-cyan-500/30",
      tag: "ReAct Coordinator",
      x: "40%",
      y: "56%",
      code: "executeAgentController(query, useAi, injectError)"
    },
    {
      id: "memory",
      title: "High-Performance Memory Cache",
      desc: "Context register storing transient conversation flows (Short-term) and long-term user objects (Episodic) with decay formulas.",
      icon: Database,
      color: "border-emerald-500 text-emerald-500 bg-emerald-50",
      glowColor: "shadow-emerald-500/30",
      tag: "Episodic & Decay Register",
      x: "10%",
      y: "56%",
      code: "updateContextMemory(intentResult, query): MemoryState"
    },
    {
      id: "sandbox",
      title: "Anomaly Sandbox Injector",
      desc: "Simulates infrastructure disruptions (timeouts, database drops, authorization flags) to verify self-healing fallback loops.",
      icon: ShieldAlert,
      color: "border-red-500 text-red-500 bg-red-50",
      glowColor: "shadow-red-500/30",
      tag: "Reliability Engineering",
      x: "70%",
      y: "56%",
      code: "if (injectError !== 'none') { runFallbackDR() }"
    },
    {
      id: "egress",
      title: "Operational Report Egress",
      desc: "Assembles completed execution diagrams, telemetries, logs, and answers for real-time visualization dashboards.",
      icon: Terminal,
      color: "border-amber-500 text-amber-500 bg-amber-50",
      glowColor: "shadow-amber-500/30",
      x: "40%",
      y: "92%",
      code: "res.json({...controllerResult, metrics, systemLogs});"
    }
  ];

  // Helper check for active state highlights
  const isStepActive = (nodeId: string) => {
    if (!activeStep) return false;
    if (nodeId === "ingress" && activeStep === "initialize") return true;
    if (nodeId === "router" && activeStep === "classify") return true;
    if (nodeId === "toolbox" && activeStep === "select") return true;
    if (nodeId === "orchestrator" && activeStep === "execute") return true;
    if (nodeId === "memory" && activeStep === "memory") return true;
    if (nodeId === "sandbox" && activeStep === "error") return true;
    if (nodeId === "egress" && activeStep === "response") return true;
    return false;
  };

  return (
    <div className="relative w-full h-[540px] bg-slate-900 rounded-xl border border-slate-800 p-6 overflow-hidden select-none">
      <div className="absolute top-4 left-4 z-10">
        <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          System Architectural Blueprint & Dataflow
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Interactive SVG blueprint. Hover over nodes to inspect runtime function binding scopes.
        </p>
      </div>

      {/* SVG Connection Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
          </linearGradient>
          <marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
          </marker>
        </defs>

        {/* Connection Pathways */}
        {/* Ingress -> Router */}
        <line x1="22%" y1="20%" x2="40%" y2="20%" stroke={isStepActive("router") ? "#38bdf8" : "#334155"} strokeWidth={isStepActive("router") ? "3" : "1.5"} markerEnd={isStepActive("router") ? "url(#arrow-active)" : "url(#arrow)"} />
        
        {/* Router -> Toolbox */}
        <line x1="52%" y1="20%" x2="70%" y2="20%" stroke={isStepActive("toolbox") ? "#38bdf8" : "#334155"} strokeWidth={isStepActive("toolbox") ? "3" : "1.5"} markerEnd={isStepActive("toolbox") ? "url(#arrow-active)" : "url(#arrow)"} />

        {/* Toolbox -> Orchestrator */}
        <line x1="82%" y1="26%" x2="52%" y2="56%" stroke={isStepActive("orchestrator") ? "#38bdf8" : "#334155"} strokeWidth={isStepActive("orchestrator") ? "3" : "1.5"} markerEnd={isStepActive("orchestrator") ? "url(#arrow-active)" : "url(#arrow)"} />

        {/* Router -> Orchestrator */}
        <line x1="46%" y1="26%" x2="46%" y2="56%" stroke={isStepActive("orchestrator") ? "#38bdf8" : "#334155"} strokeWidth={isStepActive("orchestrator") ? "3" : "1.5"} markerEnd={isStepActive("orchestrator") ? "url(#arrow-active)" : "url(#arrow)"} />

        {/* Orchestrator <-> Memory */}
        <line x1="40%" y1="62%" x2="22%" y2="62%" stroke={isStepActive("memory") ? "#10b981" : "#334155"} strokeWidth={isStepActive("memory") ? "3" : "1.5"} markerEnd={isStepActive("memory") ? "url(#arrow-active)" : "url(#arrow)"} />
        <line x1="22%" y1="62%" x2="40%" y2="62%" stroke={isStepActive("memory") ? "#10b981" : "#334155"} strokeWidth={isStepActive("memory") ? "3" : "1.5"} />

        {/* Orchestrator <-> Sandbox */}
        <line x1="52%" y1="62%" x2="70%" y2="62%" stroke={isStepActive("sandbox") ? "#ef4444" : "#334155"} strokeWidth={isStepActive("sandbox") ? "3" : "1.5"} markerEnd={isStepActive("sandbox") ? "url(#arrow-active)" : "url(#arrow)"} />

        {/* Orchestrator -> Egress */}
        <line x1="46%" y1="68%" x2="46%" y2="92%" stroke={isStepActive("egress") ? "#f59e0b" : "#334155"} strokeWidth={isStepActive("egress") ? "3" : "1.5"} markerEnd={isStepActive("egress") ? "url(#arrow-active)" : "url(#arrow)"} />
      </svg>

      {/* Interactive Node Cards */}
      <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none" style={{ zIndex: 5 }}>
        {nodes.map((node) => {
          const IconComponent = node.icon;
          const isActive = isStepActive(node.id);
          const isHovered = hoveredNode === node.id;

          return (
            <div
              key={node.id}
              className="absolute pointer-events-auto cursor-help transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-200"
              style={{ left: node.x, top: node.y }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              <div 
                className={`flex items-center gap-3 px-4 py-3 bg-slate-800 border-2 rounded-lg shadow-lg max-w-[200px] transition-all duration-300 ${
                  isActive 
                    ? "border-cyan-400 bg-slate-750 shadow-cyan-500/20 scale-105" 
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                <div className={`p-2 rounded-md ${
                  isActive ? "bg-cyan-500/10 text-cyan-400" : "bg-slate-900/50 text-slate-300"
                }`}>
                  <IconComponent className={`w-5 h-5 ${isActive ? "animate-pulse" : ""}`} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 truncate">{node.title}</h4>
                  {node.tag && (
                    <span className="text-[9px] font-mono font-semibold bg-slate-700 py-0.5 px-1.5 text-slate-300 rounded block mt-0.5 w-max">
                      {node.tag}
                    </span>
                  )}
                </div>

                {/* Micro Active Indicator */}
                {isActive && (
                  <span className="absolute -top-1 -right-1 flex h-3.  w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Hover Details Card */}
      <AnimatePresence>
        {hoveredNode && (() => {
          const matchingNode = nodes.find(n => n.id === hoveredNode);
          if (!matchingNode) return null;

          return (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-4 right-4 z-40 bg-slate-950 border border-slate-700 rounded-lg p-4 w-80 shadow-2xl pointer-events-none"
            >
              <div className="flex items-center gap-2 mb-2">
                <matchingNode.icon className="w-5 h-5 text-cyan-400" />
                <h4 className="text-xs font-bold text-slate-100">{matchingNode.title}</h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
                {matchingNode.desc}
              </p>
              <div>
                <span className="text-[9px] font-semibold text-slate-500 block mb-1 uppercase tracking-wider font-mono">
                  Target Scope Hook:
                </span>
                <code className="text-[10px] font-mono text-cyan-300 bg-slate-900 border border-slate-800 p-1.5 rounded block whitespace-pre-wrap truncate">
                  {matchingNode.code}
                </code>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
