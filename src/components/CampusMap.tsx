/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CampusNode, CampusEdge } from "../types";
import { MapPin, CheckCircle, Navigation, Info, ChevronDown, ChevronUp } from "lucide-react";

interface CampusMapProps {
  nodes: CampusNode[];
  edges: CampusEdge[];
  activePath: string[]; // Node IDs in sequence
  startNode: string;
  endNode: string;
  onSelectStart: (id: string) => void;
  onSelectEnd: (id: string) => void;
  hoveredNodeId: string | null;
  setHoveredNodeId: (id: string | null) => void;
}

export default function CampusMap({
  nodes,
  edges,
  activePath,
  startNode,
  endNode,
  onSelectStart,
  onSelectEnd,
  hoveredNodeId,
  setHoveredNodeId
}: CampusMapProps) {
  const [isLegendExpanded, setIsLegendExpanded] = useState(false);

  // Checks if a specific node is present in the computed active path
  const isNodeInPath = (id: string) => activePath.includes(id);

  // Checks if a specific edge is present on the computed active path
  const isEdgeInPath = (source: string, target: string) => {
    if (activePath.length < 2) return false;
    for (let i = 0; i < activePath.length - 1; i++) {
      const u = activePath[i];
      const v = activePath[i + 1];
      if ((u === source && v === target) || (u === target && v === source)) {
        return true;
      }
    }
    return false;
  };

  const getInitials = (nodeId: string): string => {
    switch (nodeId) {
      case "gate": return "GT";
      case "admin": return "AD";
      case "library": return "LB";
      case "engineering": return "EN";
      case "auditorium": return "AU";
      case "canteen": return "FC";
      case "hostel": return "HS";
      case "sports": return "GY";
      case "health": return "FA";
      case "placement": return "PC";
      default: return nodeId.slice(0, 2).toUpperCase();
    }
  };

  const getCleanShortName = (name: string): string => {
    return name
      .replace(" Central", "")
      .replace(" Entry", "")
      .replace(" & Archives", "")
      .replace(" & IT block", "")
      .replace(" block", "")
      .replace("University ", "")
      .replace("Campus ", "")
      .replace("Student Residency ", "Residency ")
      .replace("Athletic Field & ", "")
      .replace("Career & ", "")
      .trim();
  };

  const getNodeColor = (node: CampusNode) => {
    const isSelectedStart = node.id === startNode;
    const isSelectedEnd = node.id === endNode;
    const isPath = isNodeInPath(node.id);
    const isHovered = hoveredNodeId === node.id;

    if (isSelectedStart) return "bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-500/20 hover:bg-blue-500 ring-4 ring-blue-500/20";
    if (isSelectedEnd) return "bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-500/20 hover:bg-indigo-500 ring-4 ring-indigo-500/20";
    if (isPath) return "bg-emerald-600 border-emerald-400 text-white shadow-md ring-2 ring-emerald-500/15";
    if (isHovered) return "bg-slate-800 border-slate-600 text-slate-100 shadow-md";
    
    // Normal inactive nodes
    if (node.category === "medical") return "bg-slate-950/90 border-red-900/40 text-red-400 hover:border-red-500 hover:text-red-200";
    return "bg-slate-950/90 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700";
  };

  const getEdgeStroke = (edge: CampusEdge) => {
    if (isEdgeInPath(edge.source, edge.target)) {
      return "stroke-emerald-500 stroke-[4.5]";
    }
    if (edge.hasStairs) {
      return "stroke-amber-600/30 stroke-[1.5] stroke-dasharray-[3,3]";
    }
    return "stroke-slate-750/50 stroke-[2]";
  };

  return (
    <div className="relative w-full h-[340px] sm:h-[480px] bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl select-none group">
      {/* Grid Pattern Mesh */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:30px_30px] opacity-35"></div>

      {/* Compass Backdrop Indicator */}
      <div className="absolute bottom-6 right-6 opacity-10 pointer-events-none">
        <Navigation className="w-24 h-24 text-slate-300 transform rotate-45" />
      </div>

      {/* Campus Map Legend */}
      <div className="absolute top-4 left-4 z-10 bg-slate-950/95 border border-slate-800 rounded-xl shadow-2xl backdrop-blur-md transition-all duration-300 max-w-[240px]">
        {/* Toggle Button / Header */}
        <button
          type="button"
          onClick={() => setIsLegendExpanded(!isLegendExpanded)}
          className="w-full flex items-center justify-between gap-3 px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-900/50 rounded-xl transition-all select-none cursor-pointer"
        >
          <span className="flex items-center gap-1.5 font-bold tracking-wide">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            Nav Legend
          </span>
          {isLegendExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        {/* Legend Body */}
        {isLegendExpanded && (
          <div className="px-3 pb-3 pt-1 flex flex-col gap-2 border-t border-slate-900 text-[11px] text-slate-300 transition-all">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-600 border border-blue-450"></div>
              <span>Start Node Label</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-indigo-600 border border-indigo-450"></div>
              <span>Target End Point</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-emerald-600 border border-emerald-450"></div>
              <span>Dijkstra Best Path</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-0.5 w-6 bg-slate-400"></div>
              <span>Accessible Walkway</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-0.5 w-6 border-t-2 border-dashed border-amber-400"></div>
              <span className="text-amber-400">Staircase Access Only</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1 italic border-t border-slate-900 pt-1.5 leading-normal">
              💡 Directly tap node pins on map to coordinate paths.
            </p>
          </div>
        )}
      </div>

      {/* SVG Canvas for Pathway Connections */}
      <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
        {edges.map((edge, index) => {
          const sNode = nodes.find(n => n.id === edge.source);
          const tNode = nodes.find(n => n.id === edge.target);
          if (!sNode || !tNode) return null;

          const isPath = isEdgeInPath(edge.source, edge.target);

          return (
            <g key={`edge-${index}`}>
              {/* Thick transparent backing for easy hover tracking */}
              <line
                x1={`${sNode.x}%`}
                y1={`${sNode.y}%`}
                x2={`${tNode.x}%`}
                y2={`${tNode.y}%`}
                className="stroke-transparent stroke-[12] cursor-help"
                title={`${edge.description} (${edge.distance}m)`}
              />
              {/* Actual render path line */}
              <line
                x1={`${sNode.x}%`}
                y1={`${sNode.y}%`}
                x2={`${tNode.x}%`}
                y2={`${tNode.y}%`}
                className={`transition-all duration-300 ${getEdgeStroke(edge)}`}
              />
              {/* Highlight active routing with subtle glowing overlay */}
              {isPath && (
                <line
                  x1={`${sNode.x}%`}
                  y1={`${sNode.y}%`}
                  x2={`${tNode.x}%`}
                  y2={`${tNode.y}%`}
                  className="stroke-emerald-400 stroke-[4.5] opacity-50 animate-pulse"
                  style={{ strokeDasharray: "8, 4" }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Map Interactive Pins Overlay */}
      <div className="absolute inset-0 w-full h-full" style={{ zIndex: 2 }}>
        {nodes.map((node) => {
          const isSelectedStart = node.id === startNode;
          const isSelectedEnd = node.id === endNode;
          const isPath = isNodeInPath(node.id);
          const isHovered = hoveredNodeId === node.id;
          const isFeatured = isSelectedStart || isSelectedEnd || isPath || isHovered;

          return (
            <div
              key={node.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
              style={{ left: `${node.x}%`, top: `${node.y}%`, zIndex: isFeatured ? 20 : 5 }}
            >
              {/* Quick action button for interaction */}
              <button
                type="button"
                onClick={() => {
                  if (isSelectedStart) {
                    onSelectStart(""); // allows toggling off
                  } else if (!startNode || (startNode && endNode)) {
                    onSelectStart(node.id);
                  } else {
                    onSelectEnd(node.id);
                  }
                }}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                className={`flex items-center justify-center transition-all duration-300 border cursor-pointer ${
                  isFeatured 
                    ? "px-3 py-1.5 h-8 rounded-full text-[11px] font-bold shadow-lg" 
                    : "w-8 h-8 rounded-full text-[10px] font-bold shadow-sm"
                } ${getNodeColor(node)}`}
              >
                {/* Ping animations for active start/end or warning states */}
                {isSelectedStart && (
                  <span className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping pointer-events-none" />
                )}
                {isSelectedEnd && (
                  <span className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping pointer-events-none" />
                )}
                {node.category === "medical" && !isSelectedStart && !isSelectedEnd && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full animate-pulse border border-slate-900" />
                )}

                {/* Inner Icon or Abbreviation Label */}
                <div className="flex items-center gap-1.5 leading-none">
                  {isSelectedStart ? (
                    <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
                  ) : isSelectedEnd ? (
                    <CheckCircle className="w-3.5 h-3.5 text-white shrink-0" />
                  ) : (
                    !isFeatured && (
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        node.category === "medical" 
                          ? "bg-red-500" 
                          : node.category === "academic"
                            ? "bg-sky-400"
                            : node.category === "administrative"
                              ? "bg-indigo-400"
                              : node.category === "sports"
                                ? "bg-emerald-400"
                                : node.category === "food"
                                  ? "bg-amber-400"
                                  : node.category === "residential"
                                    ? "bg-teal-400"
                                    : "bg-purple-400"
                      }`} />
                    )
                  )}

                  {isFeatured ? (
                    <span className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[130px] font-semibold tracking-tight">
                      {getCleanShortName(node.name)}
                    </span>
                  ) : (
                    <span className="font-mono text-[9px] uppercase tracking-tighter text-center w-full block">
                      {getInitials(node.id)}
                    </span>
                  )}

                  {isFeatured && isSelectedStart && <span className="bg-blue-800/60 text-[8px] px-1 rounded font-mono shrink-0 ml-0.5">START</span>}
                  {isFeatured && isSelectedEnd && <span className="bg-indigo-800/60 text-[8px] px-1 rounded font-mono shrink-0 ml-0.5">END</span>}
                </div>
              </button>

              {/* Floating Tooltip information box when hovering */}
              {isHovered && (
                <div className="absolute top-10 left-1/2 transform -translate-x-1/2 z-50 bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-2xl backdrop-blur-md text-slate-100 w-52 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-1.5 border-b border-slate-900 pb-1.5 mb-1.5">
                    <span className="font-bold text-slate-100 leading-tight block">{node.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed mb-2">{node.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] tracking-wider uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                      {node.category}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">ID: {node.id}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
