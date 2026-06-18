"use client";

import React from "react";
import { ExternalLink, Award } from "lucide-react";
import { GlassCard } from "./glass-card";

interface Source {
  id: string;
  title: string;
  url: string;
  domain: string;
  favicon: string;
  snippet: string;
  relevance: "high" | "medium" | "low";
}

interface SourceGalleryProps {
  sources: Source[];
}

export function SourceGallery({ sources }: SourceGalleryProps) {
  if (!sources || sources.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 bg-white/[0.02] border border-border-glass rounded-xl">
        No sources listed for this research session.
      </div>
    );
  }

  const getRelevanceStyle = (relevance: string) => {
    switch (relevance) {
      case "high":
        return "bg-success/10 text-success border border-success/30";
      case "medium":
        return "bg-secondary/10 text-secondary border border-secondary/30";
      default:
        return "bg-slate-500/10 text-slate-400 border border-slate-500/30";
    }
  };

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6 [column-fill:_balance]">
      {sources.map((source) => {
        return (
          <GlassCard
            key={source.id}
            className="break-inside-avoid relative group cursor-pointer flex flex-col justify-between"
            onClick={() => window.open(source.url, "_blank")}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-border-glass p-2 flex items-center justify-center overflow-hidden shrink-0">
                  {/* Fallback to text initials if logo fails to load */}
                  <img
                    src={source.favicon}
                    alt={source.domain}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://www.google.com/s2/favicons?sz=64&domain=${source.domain}`;
                    }}
                  />
                </div>
                <div>
                  <h4 className="font-display font-semibold text-sm text-slate-200 line-clamp-1 group-hover:text-primary transition-colors">
                    {source.title}
                  </h4>
                  <span className="text-xs text-slate-400">{source.domain}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${getRelevanceStyle(source.relevance)}`}>
                  {source.relevance}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4 line-clamp-4">
              {source.snippet}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.04] text-[10px] text-slate-400 font-medium">
              <span className="flex items-center gap-1">
                <Award className="w-3 h-3 text-secondary" />
                Verified Reference
              </span>
              <span className="flex items-center gap-1 text-primary group-hover:text-secondary transition-colors">
                Visit Source
                <ExternalLink className="w-2.5 h-2.5" />
              </span>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
