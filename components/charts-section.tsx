"use client";

import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { GlassCard } from "./glass-card";
import { TrendingUp } from "lucide-react";

interface ChartData {
  type: "line" | "bar" | "area";
  title: string;
  data: any[];
  xKey: string;
  yKeys: string[];
}

interface ChartsSectionProps {
  charts: ChartData[];
}

export function ChartsSection({ charts }: ChartsSectionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !charts || charts.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center rounded-xl bg-white/[0.02] border border-border-glass text-slate-400">
        <TrendingUp className="w-5 h-5 mr-2 animate-pulse" />
        No charting data available for this query.
      </div>
    );
  }

  const getChartColors = (index: number) => {
    const palette = [
      { stroke: "#6D5DFB", fill: "rgba(109, 93, 251, 0.2)" }, // Primary
      { stroke: "#00E5FF", fill: "rgba(0, 229, 255, 0.2)" }, // Secondary
      { stroke: "#FF6B6B", fill: "rgba(255, 107, 107, 0.2)" }  // Accent
    ];
    return palette[index % palette.length];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {charts.map((chart, cIdx) => {
        return (
          <GlassCard key={cIdx} className="w-full flex flex-col justify-between" hover={false}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-secondary" />
                {chart.title}
              </h3>
            </div>
            
            <div className="h-[300px] w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                {chart.type === "area" ? (
                  <AreaChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      {chart.yKeys.map((yKey, yIdx) => {
                        const colors = getChartColors(yIdx);
                        return (
                          <linearGradient key={yKey} id={`grad-${cIdx}-${yIdx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={colors.stroke} stopOpacity={0.4}/>
                            <stop offset="95%" stopColor={colors.stroke} stopOpacity={0.01}/>
                          </linearGradient>
                        );
                      })}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey={chart.xKey} stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10, 15, 30, 0.9)",
                        borderColor: "rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                    {chart.yKeys.map((yKey, yIdx) => {
                      const colors = getChartColors(yIdx);
                      return (
                        <Area
                          key={yKey}
                          type="monotone"
                          dataKey={yKey}
                          stroke={colors.stroke}
                          strokeWidth={2}
                          fillOpacity={1}
                          fill={`url(#grad-${cIdx}-${yIdx})`}
                        />
                      );
                    })}
                  </AreaChart>
                ) : chart.type === "bar" ? (
                  <BarChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey={chart.xKey} stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10, 15, 30, 0.9)",
                        borderColor: "rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                    {chart.yKeys.map((yKey, yIdx) => {
                      const colors = getChartColors(yIdx);
                      return (
                        <Bar
                          key={yKey}
                          dataKey={yKey}
                          fill={colors.stroke}
                          radius={[4, 4, 0, 0]}
                        />
                      );
                    })}
                  </BarChart>
                ) : (
                  <LineChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey={chart.xKey} stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10, 15, 30, 0.9)",
                        borderColor: "rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: "10px" }} />
                    {chart.yKeys.map((yKey, yIdx) => {
                      const colors = getChartColors(yIdx);
                      return (
                        <Line
                          key={yKey}
                          type="monotone"
                          dataKey={yKey}
                          stroke={colors.stroke}
                          strokeWidth={2}
                          activeDot={{ r: 6 }}
                        />
                      );
                    })}
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
