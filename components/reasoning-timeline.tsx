"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Info, Brain } from "lucide-react";
import { GlassCard } from "./glass-card";

interface TimelineNode {
  agent: string;
  title: string;
  description: string;
  status: "success" | "warning" | "info";
  timestamp: string;
}

interface ReasoningTimelineProps {
  timeline: TimelineNode[];
}

export function ReasoningTimeline({ timeline }: ReasoningTimelineProps) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 bg-white/[0.02] border border-border-glass rounded-xl">
        No agent traces available.
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-accent" />;
      default:
        return <Info className="w-5 h-5 text-secondary" />;
    }
  };

  const getAgentColor = (agent: string) => {
    const name = agent.toLowerCase();
    if (name.includes("plan")) return "text-primary border-primary/20 bg-primary/5";
    if (name.includes("research")) return "text-secondary border-secondary/20 bg-secondary/5";
    if (name.includes("valid")) return "text-success border-success/20 bg-success/5";
    return "text-accent border-accent/20 bg-accent/5";
  };

  return (
    <div className="relative border-l border-white/[0.08] ml-4 md:ml-6 space-y-8 py-4">
      {timeline.map((node, index) => {
        return (
          <div key={index} className="relative pl-8 md:pl-10 group">
            {/* Timeline Bullet */}
            <div className="absolute -left-[11px] top-1.5 flex items-center justify-center bg-[#050816] rounded-full border border-border-glass p-0.5 group-hover:scale-110 transition-transform duration-200">
              {getStatusIcon(node.status)}
            </div>

            {/* Content Card */}
            <GlassCard hover={true} className="flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getAgentColor(node.agent)}`}>
                    {node.agent}
                  </span>
                  <h4 className="font-display font-semibold text-sm text-slate-200">
                    {node.title}
                  </h4>
                </div>
                <span className="text-[10px] text-slate-400 font-mono sm:self-center">
                  {node.timestamp}
                </span>
              </div>
              
              <p className="text-xs text-slate-300 leading-relaxed pl-1">
                {node.description}
              </p>
            </GlassCard>
          </div>
        );
      })}
    </div>
  );
}
