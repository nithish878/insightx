"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Sparkles,
  History,
  Settings,
  Download,
  FileText,
  Database,
  TrendingUp,
  Clock,
  Compass,
  Layers,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Loader2,
  ChevronRight,
  ExternalLink,
  ChevronDown,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  Brain,
  Menu,
  X,
  Share2,
  Check
} from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { ChartsSection } from "@/components/charts-section";
import { SourceGallery } from "@/components/source-gallery";
import { ReasoningTimeline } from "@/components/reasoning-timeline";

// Interfaces from backend
import { ResearchResult, ResearchSource, ResearchTimelineNode } from "@/lib/agents";

interface HistoryItem {
  id: string;
  query: string;
  timestamp: string;
  result: ResearchResult;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  
  // Settings & Custom OpenAI Key
  const [showSettings, setShowSettings] = useState(false);
  const [openaiKey, setOpenaiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  
  // Real-time Research pipeline states
  const [currentStep, setCurrentStep] = useState<"planning" | "searching" | "scraping" | "validating" | "synthesizing" | "done" | "idle">("idle");
  const [progressStatus, setProgressStatus] = useState("Initializing Research pipeline...");
  const [progressDetails, setProgressDetails] = useState("Awaiting search inputs.");
  const [pipelineLogs, setPipelineLogs] = useState<{ msg: string; time: string; type: string }[]>([]);
  const [streamedSummary, setStreamedSummary] = useState("");
  
  // Final parsed result
  const [result, setResult] = useState<ResearchResult | null>(null);
  
  // Local storage history
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // Responsive sidebar toggles for mobile view
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // UI Accordion Toggles
  const [evidenceOpen, setEvidenceOpen] = useState(true);
  const [reasoningOpen, setReasoningOpen] = useState(true);
  const [tableOpen, setTableOpen] = useState(true);

  // Copy report feedback state
  const [copied, setCopied] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Load history and API keys from LocalStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("insightx_history");
    if (savedHistory) {
      try { setHistory(JSON.parse(savedHistory)); } catch (e) { console.error(e); }
    }
    const savedKey = localStorage.getItem("insightx_openai_key");
    if (savedKey) {
      setOpenaiKey(savedKey);
    }
  }, []);

  // Auto scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [pipelineLogs]);

  // Save key
  const handleSaveSettings = () => {
    localStorage.setItem("insightx_openai_key", openaiKey);
    setShowSettings(false);
  };

  const handleClearSettings = () => {
    setOpenaiKey("");
    localStorage.removeItem("insightx_openai_key");
    setShowSettings(false);
  };

  // Add search query to local storage history
  const saveToHistory = (q: string, res: ResearchResult) => {
    const newItem: HistoryItem = {
      id: `hist-${Date.now()}`,
      query: q,
      timestamp: new Date().toLocaleString(),
      result: res
    };
    const updated = [newItem, ...history.filter(h => h.query.toLowerCase() !== q.toLowerCase())].slice(0, 10);
    setHistory(updated);
    localStorage.setItem("insightx_history", JSON.stringify(updated));
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem("insightx_history", JSON.stringify(updated));
    if (result && history.find(item => item.id === id)?.result === result) {
      setResult(null);
      setStatus("idle");
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setQuery(item.query);
    setResult(item.result);
    setStreamedSummary(item.result.executiveSummary);
    setStatus("success");
    setCurrentStep("done");
    setSidebarOpen(false); // close drawer on mobile
  };

  // Preset query chips
  const examples = [
    "How many AirPods were sold this year?",
    "OpenAI revenue 2026",
    "EV market share in India"
  ];

  const handleExampleClick = (txt: string) => {
    setQuery(txt);
    triggerResearch(txt);
  };

  // The core SSE trigger logic
  const triggerResearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    // Reset states
    setStatus("loading");
    setStreamedSummary("");
    setResult(null);
    setPipelineLogs([]);
    setErrorMessage("");
    setCurrentStep("planning");
    setProgressStatus("Planning research subtasks...");
    setProgressDetails("Activating Planning Agent.");
    
    const addLog = (msg: string, type: string = "info") => {
      setPipelineLogs(prev => [...prev, {
        msg,
        time: new Date().toLocaleTimeString(),
        type
      }]);
    };

    addLog(`Research Request received: "${searchQuery}"`, "info");
    addLog("Formulating agent sub-queries...", "info");

    try {
      const response = await fetch(`/api/research?query=${encodeURIComponent(searchQuery)}`, {
        method: "GET",
        headers: {
          "x-openai-key": openaiKey || ""
        }
      });

      if (!response.ok) {
        throw new Error(`Pipeline response error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        throw new Error("Unable to read streaming response body.");
      }

      let buffer = "";
      let currentEvent = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          if (trimmed.startsWith("event:")) {
            currentEvent = trimmed.substring(6).trim();
          } else if (trimmed.startsWith("data:")) {
            const dataStr = trimmed.substring(5).trim();
            let data: any = {};
            try {
              data = JSON.parse(dataStr);
            } catch (e) {
              console.error("Failed to parse SSE JSON:", e, dataStr);
              continue;
            }

            if (currentEvent === "progress") {
              setCurrentStep(data.step);
              setProgressStatus(data.status);
              setProgressDetails(data.details || "");
              addLog(`${data.status} - ${data.details || ""}`, "agent");
            } else if (currentEvent === "chunk") {
              setStreamedSummary(prev => prev + data.content + " ");
            } else if (currentEvent === "result") {
              const resObj: ResearchResult = data;
              setResult(resObj);
              setStatus("success");
              saveToHistory(searchQuery, resObj);
              addLog("Data synthesis completed. Dashboard updated.", "success");
            } else if (currentEvent === "error") {
              throw new Error(data.message || "Pipeline error");
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred during deep research.");
      setStatus("error");
      addLog(`Error encountered: ${err.message || "Runtime failure"}`, "error");
    }
  };

  // Export functions
  const downloadJSON = () => {
    if (!result) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `InsightX_Report_${query.replace(/\s+/g, "_")}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const downloadMarkdown = () => {
    if (!result) return;
    let mdText = `# Research Report: ${query}\n\n`;
    mdText += `## Executive Summary\n\n${result.executiveSummary}\n\n`;
    mdText += `## Key Findings\n\n`;
    result.keyFindings.forEach(f => { mdText += `- ${f}\n`; });
    mdText += `\n## Confidence Score: ${result.confidenceScore}%\n\n`;
    mdText += `### Confidence Analysis\n${result.confidenceAnalysis}\n\n`;
    mdText += `## Metrics\n\n`;
    result.metrics.forEach(m => {
      mdText += `- **${m.label}**: ${m.value} (${m.change || "No change"})\n`;
    });
    mdText += `\n## Sources\n\n`;
    result.sources.forEach(s => {
      mdText += `- [${s.title}](${s.url}) (${s.domain}) - Relevance: ${s.relevance}\n`;
    });
    mdText += `\n## Detailed Reasoning\n\n${result.detailedReasoning}\n\n`;
    
    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(mdText);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `InsightX_Report_${query.replace(/\s+/g, "_")}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const copyToClipboard = () => {
    if (!result) return;
    let text = `Executive Summary:\n${result.executiveSummary}\n\nKey Findings:\n`;
    result.keyFindings.forEach(f => { text += `- ${f}\n`; });
    text += `\nSources:\n`;
    result.sources.slice(0, 5).forEach(s => { text += `- ${s.title} (${s.url})\n`; });

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const printPDF = () => {
    window.print();
  };

  // Helper for Circular Gauge
  const getConfidenceGauge = () => {
    if (!result) return null;
    const score = result.confidenceScore;
    const radius = 42;
    const circ = 2 * Math.PI * radius;
    const strokeDashoffset = circ - (score / 100) * circ;

    const getColor = (s: number) => {
      if (s >= 90) return "stroke-success";
      if (s >= 70) return "stroke-secondary";
      return "stroke-accent";
    };

    const getGlowShadow = (s: number) => {
      if (s >= 90) return "shadow-[0_0_15px_rgba(0,208,132,0.2)]";
      if (s >= 70) return "shadow-[0_0_15px_rgba(0,229,255,0.2)]";
      return "shadow-[0_0_15px_rgba(255,107,107,0.2)]";
    };

    return (
      <div className="relative w-28 h-28 flex items-center justify-center">
        {/* Soft Background Pulse Ring */}
        <div className={`absolute w-24 h-24 rounded-full border border-white/[0.02] bg-white/[0.01] animate-ping opacity-15`}></div>
        <svg className="w-full h-full transform -rotate-90">
          <defs>
            <linearGradient id="successGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D084" />
              <stop offset="100%" stopColor="#00E5FF" />
            </linearGradient>
            <linearGradient id="secondaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#6D5DFB" />
            </linearGradient>
            <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#FF8E53" />
            </linearGradient>
          </defs>
          {/* Background circle */}
          <circle
            cx="56"
            cy="56"
            r={radius}
            className="stroke-slate-800/60"
            strokeWidth="5"
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke={score >= 90 ? "url(#successGrad)" : score >= 70 ? "url(#secondaryGrad)" : "url(#accentGrad)"}
            strokeWidth="7"
            fill="transparent"
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold font-display text-white tracking-tighter">{score}%</span>
          <span className="text-[8px] uppercase font-bold tracking-widest text-slate-400 mt-0.5">Rating</span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#050816] text-[#e2e8f0] flex flex-col md:flex-row relative font-sans overflow-x-hidden selection:bg-primary/30 selection:text-white">
      {/* Background Animated Meshes & Auroras */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Futuristic Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.007)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.007)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-70"></div>
        
        {/* Soft floating colored orbs */}
        <div className="absolute -top-[20%] left-[10%] w-[500px] h-[500px] rounded-full bg-primary/8 blur-[130px] animate-pulse-slow"></div>
        <div className="absolute top-[30%] -right-[10%] w-[600px] h-[600px] rounded-full bg-secondary/6 blur-[150px] animate-pulse-slow"></div>
        <div className="absolute -bottom-[20%] left-[30%] w-[450px] h-[450px] rounded-full bg-accent/4 blur-[120px] animate-pulse-slow"></div>
      </div>

      {/* MOBILE HEADER BAR */}
      <div className="md:hidden w-full h-14 border-b border-border-glass bg-[#050816]/85 backdrop-blur-xl px-4 flex items-center justify-between z-30 shrink-0 sticky top-0 no-print">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_10px_rgba(109,93,251,0.4)]">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-extrabold text-sm tracking-wide bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            InsightX
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg border border-border-glass bg-white/[0.02] text-slate-300 hover:text-white"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* SIDEBAR (Collapsible Drawer on Mobile, Fixed Sidebar on Desktop) */}
      <aside
        className={`
          fixed md:relative inset-y-0 left-0 w-64 bg-[#080d1a]/95 md:bg-[#070b16]/80 border-r border-border-glass p-6 flex flex-col justify-between shrink-0 z-20 backdrop-blur-2xl no-print transition-all duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          h-[calc(100vh-3.5rem)] md:h-screen top-14 md:top-0
        `}
      >
        <div className="flex flex-col gap-7 h-full overflow-hidden">
          {/* Logo (Desktop only) */}
          <div className="hidden md:flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(109,93,251,0.5)] border border-white/10 shrink-0">
              <Sparkles className="w-4.5 h-4.5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-black text-md bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent tracking-tight">
                InsightX
              </h1>
              <span className="text-[8px] font-bold text-secondary uppercase tracking-widest block -mt-1">
                Intelligence Engine
              </span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => { setStatus("idle"); setQuery(""); setResult(null); setSidebarOpen(false); }}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-xs shadow-[0_4px_20px_rgba(109,93,251,0.25)] hover:shadow-[0_4px_30px_rgba(109,93,251,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 border border-white/10 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            New Research
          </button>

          {/* History */}
          <div className="flex-1 flex flex-col gap-4 overflow-hidden min-h-[150px]">
            <h3 className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1 shrink-0">
              <History className="w-3.5 h-3.5 text-primary" />
              Session History
            </h3>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[350px] md:max-h-none">
              {history.length === 0 ? (
                <div className="text-[11px] text-slate-500 italic p-4 rounded-xl border border-white/[0.01] bg-white/[0.005] text-center">
                  No sessions recorded yet.
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    className={`group w-full text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between text-xs
                      ${result && query.toLowerCase() === item.query.toLowerCase()
                        ? "bg-primary/15 border-primary/40 text-white shadow-[0_4px_15px_rgba(109,93,251,0.1)]"
                        : "bg-white/[0.01] border-white/[0.03] text-slate-400 hover:bg-white/[0.03] hover:border-white/[0.08] hover:text-white"
                      }
                    `}
                  >
                    <span className="truncate pr-2 font-medium">{item.query}</span>
                    <button
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded text-slate-400 hover:text-accent transition-all duration-150"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Footer Settings */}
        <div className="pt-4 border-t border-white/[0.05] flex flex-col gap-3 shrink-0">
          <button
            onClick={() => { setShowSettings(true); setSidebarOpen(false); }}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl text-xs text-slate-400 hover:bg-white/[0.04] hover:text-white transition-all font-medium border border-transparent hover:border-white/[0.03]"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            Config Dashboard
          </button>
          <div className="flex items-center justify-between px-1 text-[9px] text-slate-500 font-mono">
            <span>PLATFORM ACTIVE</span>
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span>
          </div>
        </div>
      </aside>

      {/* CENTER & RIGHT CONTENT CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 relative z-10 w-full min-h-[calc(100vh-3.5rem)] md:min-h-screen">
        {/* Header Bar */}
        <header className="h-16 border-b border-border-glass px-6 flex items-center justify-between bg-[#050816]/40 backdrop-blur-xl no-print shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold font-mono text-secondary px-2.5 py-1 rounded-full bg-secondary/10 border border-secondary/20 tracking-wider">
              COGNITIVE INDEX ONLINE
            </span>
          </div>
          {status === "success" && result && (
            <div className="flex items-center gap-2 animate-fade-in text-xs">
              <button
                onClick={copyToClipboard}
                className="py-2 px-3.5 rounded-xl border border-border-glass bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white font-semibold flex items-center gap-1.5 transition duration-200 active:scale-95"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                onClick={printPDF}
                className="py-2 px-3.5 rounded-xl border border-border-glass bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white font-semibold flex items-center gap-1.5 transition duration-200 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </button>
              <button
                onClick={downloadMarkdown}
                className="hidden sm:flex py-2 px-3.5 rounded-xl border border-border-glass bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white font-semibold items-center gap-1.5 transition duration-200 active:scale-95"
              >
                <FileText className="w-3.5 h-3.5 text-primary" />
                Markdown
              </button>
              <button
                onClick={downloadJSON}
                className="hidden sm:flex py-2 px-3.5 rounded-xl border border-border-glass bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white font-semibold items-center gap-1.5 transition duration-200 active:scale-95"
              >
                <Database className="w-3.5 h-3.5 text-secondary" />
                JSON
              </button>
            </div>
          )}
        </header>

        {/* IDLE HERO SEARCH AREA */}
        {status === "idle" && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full text-center gap-12 z-10">
            <div className="flex flex-col gap-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_30px_rgba(109,93,251,0.4)] border border-white/10 mb-4 animate-bounce">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h2 className="font-display font-black text-4xl sm:text-6xl text-white tracking-tighter leading-none bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent px-2">
                Deep Web Research.<br/>Autonomous Results.
              </h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed mt-2 font-medium">
                InsightX orchestrates multi-agent pipelines to search, crawl, validate, and structure the web into premium research dashboards.
              </p>
            </div>

            {/* Search Box */}
            <div className="w-full relative group px-2">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-secondary to-primary rounded-2xl blur-lg opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <div className="relative flex items-center bg-[#0a0f1d]/90 backdrop-blur-2xl rounded-2xl border border-border-glass p-2.5 pr-3.5 shadow-2xl">
                <Search className="w-5.5 h-5.5 text-slate-500 ml-4 shrink-0" />
                <input
                  type="text"
                  placeholder="Ask any research question in natural language..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && triggerResearch(query)}
                  className="w-full bg-transparent border-0 ring-0 focus:ring-0 outline-none px-4 py-3 text-sm text-white placeholder-slate-600 font-medium"
                />
                <button
                  onClick={() => triggerResearch(query)}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-xs transition duration-300 hover:shadow-[0_0_20px_rgba(109,93,251,0.45)] hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 shrink-0 border border-white/10"
                >
                  Research
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Preset Query Chips */}
            <div className="flex flex-col gap-3.5">
              <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                Suggested research queries
              </span>
              <div className="flex flex-wrap justify-center gap-2.5 px-4">
                {examples.map((item) => (
                  <button
                    key={item}
                    onClick={() => handleExampleClick(item)}
                    className="py-2 px-4 rounded-xl border border-border-glass bg-white/[0.02] text-xs text-slate-300 hover:bg-white/[0.06] hover:border-primary/40 hover:text-white transition duration-200 shadow-sm font-semibold active:scale-95"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LOADING STATE VIEW */}
        {status === "loading" && (
          <div className="flex-1 flex flex-col lg:flex-row relative z-10 w-full overflow-hidden">
            {/* Left Loader Panel */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 text-center max-w-xl mx-auto w-full gap-8">
              <div className="w-20 h-20 rounded-2xl bg-white/[0.01] border border-border-glass flex items-center justify-center shadow-[0_12px_40px_rgba(0,0,0,0.5)] relative">
                <div className="absolute inset-0 rounded-2xl border border-primary/20 animate-ping opacity-35"></div>
                <div className="absolute inset-2 rounded-xl bg-gradient-to-tr from-primary/10 to-secondary/10 opacity-60"></div>
                <Loader2 className="w-10 h-10 text-secondary animate-spin z-10" />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-display font-black text-xl text-white tracking-tight animate-pulse">
                  Agent Engine Searching Web...
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                  Connecting to Context.dev Index. Scraping pages, extracting metrics, and cross-referencing values in real time.
                </p>
              </div>

              {/* Dynamic Skeleton Loader */}
              <div className="w-full flex flex-col gap-4 p-6 rounded-2xl bg-white/[0.01] border border-border-glass text-left relative overflow-hidden">
                {/* Scanner scanline effect */}
                <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent top-0 animate-[bounce_3s_infinite] opacity-60"></div>
                <div className="h-4 bg-white/5 rounded w-1/4 animate-pulse"></div>
                <div className="h-2.5 bg-white/5 rounded w-full animate-pulse"></div>
                <div className="h-2.5 bg-white/5 rounded w-11/12 animate-pulse"></div>
                <div className="h-2.5 bg-white/5 rounded w-3/4 animate-pulse"></div>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="h-14 bg-white/5 rounded-xl animate-pulse"></div>
                  <div className="h-14 bg-white/5 rounded-xl animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDEBAR (Live Research Activity Log) */}
            <aside className="w-full lg:w-80 bg-[#070b16]/75 border-t lg:border-t-0 lg:border-l border-border-glass p-6 flex flex-col gap-6 shrink-0 backdrop-blur-xl max-h-[350px] lg:max-h-none overflow-y-auto">
              <div className="flex flex-col gap-4 h-full justify-between">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
                    <Compass className="w-4.5 h-4.5 text-secondary animate-pulse" />
                    Agent Network Progress
                  </h3>

                  {/* Steps List */}
                  <div className="space-y-2.5 pt-2">
                    {[
                      { id: "planning", label: "Formulating Query Plan" },
                      { id: "searching", label: "Running Context.dev Search" },
                      { id: "scraping", label: "Scraping Webpage Text" },
                      { id: "validating", label: "Cross-Checking Metrics" },
                      { id: "synthesizing", label: "Synthesizing Report & Graphs" }
                    ].map((s) => {
                      const stepOrder = ["planning", "searching", "scraping", "validating", "synthesizing", "done"];
                      const currentIdx = stepOrder.indexOf(currentStep);
                      const itemIdx = stepOrder.indexOf(s.id);
                      
                      const isCompleted = itemIdx < currentIdx;
                      const isActive = s.id === currentStep || (s.id === "searching" && currentStep === "scraping");

                      return (
                        <div key={s.id} className="flex items-center justify-between text-xs p-3 rounded-xl border border-white/[0.02] bg-white/[0.005]">
                          <span className={`font-semibold ${isActive ? "text-white" : isCompleted ? "text-slate-400" : "text-slate-600"}`}>
                            {s.label}
                          </span>
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-success" />
                          ) : isActive ? (
                            <Loader2 className="w-4 h-4 text-secondary animate-spin" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded-full border border-slate-800 bg-transparent"></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Log Terminal console */}
                <div className="flex flex-col gap-2 mt-4">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                    Active stream console
                  </span>
                  <div className="h-44 rounded-xl bg-black/55 border border-border-glass p-3.5 font-mono text-[9px] text-slate-400 overflow-y-auto space-y-1.5 scrollbar-none">
                    {pipelineLogs.map((l, i) => (
                      <div key={i} className="leading-tight">
                        <span className="text-secondary">{`[${l.time}]`}</span>{" "}
                        <span className={l.type === "error" ? "text-accent" : l.type === "success" ? "text-success" : "text-slate-300"}>
                          {l.msg}
                        </span>
                      </div>
                    ))}
                    <div ref={logsEndRef}></div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* ERROR STATE VIEW */}
        {status === "error" && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto w-full gap-6">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-display font-black text-xl text-white tracking-tight">
                Pipeline Interrupted
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                {errorMessage || "The agent network failed to fetch Context.dev pages or synthesize details."}
              </p>
            </div>
            <button
              onClick={() => triggerResearch(query)}
              className="py-3 px-6 rounded-xl bg-white/[0.04] border border-border-glass hover:bg-white/[0.08] text-white font-bold text-xs transition"
            >
              Retry Pipeline
            </button>
          </div>
        )}

        {/* REPORT RESULTS PAGE */}
        {status === "success" && result && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 max-w-6xl w-full mx-auto z-10 selection:bg-primary/25">
            {/* TOP CARD: Executive Summary & Circular Gauge */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Executive Summary */}
              <GlassCard className="lg:col-span-3 flex flex-col justify-between border-l-4 border-l-primary" hover={false}>
                <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="w-4.5 h-4.5 text-secondary animate-pulse" />
                  Synthesis Summary
                </div>
                <div className="text-sm text-slate-300 leading-relaxed space-y-4 font-sans select-text">
                  {streamedSummary ? (
                    streamedSummary.split("\n\n").map((para, pIdx) => {
                      const boldRegex = /\*\*(.*?)\*\*/g;
                      const parts = [];
                      let lastIndex = 0;
                      let match;
                      
                      while ((match = boldRegex.exec(para)) !== null) {
                        parts.push(para.substring(lastIndex, match.index));
                        parts.push(<strong key={match.index} className="font-bold text-white shadow-[0_0_10px_rgba(255,255,255,0.05)]">{match[1]}</strong>);
                        lastIndex = boldRegex.lastIndex;
                      }
                      parts.push(para.substring(lastIndex));

                      return (
                        <p key={pIdx} className="leading-relaxed">
                          {parts.length > 1 ? parts : para}
                        </p>
                      );
                    })
                  ) : (
                    <div className="h-20 flex items-center gap-2 text-slate-500 italic">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      Loading report summary...
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Confidence Gauge */}
              <GlassCard className="flex flex-col items-center justify-center text-center gap-4 bg-gradient-to-b from-white/[0.04] to-transparent" hover={false}>
                {getConfidenceGauge()}
                <p className="text-[10px] text-slate-400 leading-relaxed max-w-[190px]">
                  Consensus score synthesized across {result.sources.length} separate web sources.
                </p>
              </GlassCard>
            </div>

            {/* KEY METRICS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {result.metrics.map((metric, index) => {
                const getBorderColor = (type?: string) => {
                  if (type === "success") return "hover:border-success/35";
                  if (type === "warning") return "hover:border-accent/35";
                  if (type === "info") return "hover:border-secondary/35";
                  return "hover:border-primary/35";
                };

                const getChangeColor = (type?: string) => {
                  if (type === "success") return "text-success bg-success/10 border border-success/20";
                  if (type === "warning") return "text-accent bg-accent/10 border border-accent/20";
                  if (type === "info") return "text-secondary bg-secondary/10 border border-secondary/20";
                  return "text-slate-400 bg-white/5 border border-white/10";
                };

                return (
                  <GlassCard
                    key={index}
                    className={`flex flex-col justify-between h-28 relative group overflow-hidden p-5 ${getBorderColor(metric.type)}`}
                  >
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">
                      {metric.label}
                    </span>
                    <div className="flex items-baseline justify-between mt-2.5">
                      <span className="font-display font-black text-2xl text-white tracking-tight">
                        {metric.value}
                      </span>
                      {metric.change && (
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${getChangeColor(metric.type)}`}>
                          {metric.change}
                        </span>
                      )}
                    </div>
                  </GlassCard>
                );
              })}
            </div>

            {/* DYNAMIC CHARTS */}
            <ChartsSection charts={result.charts} />

            {/* DATA TABLE */}
            {result.dataTable && result.dataTable.length > 0 && (
              <GlassCard hover={false} className="overflow-hidden">
                <div
                  onClick={() => setTableOpen(!tableOpen)}
                  className="flex items-center justify-between cursor-pointer border-b border-white/[0.06] pb-4 mb-4 select-none"
                >
                  <h3 className="font-display font-semibold text-md sm:text-lg text-slate-100 flex items-center gap-2">
                    <Database className="w-5 h-5 text-secondary" />
                    Structured Extract Array
                  </h3>
                  <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-250 ${tableOpen ? "transform rotate-180" : ""}`} />
                </div>
                
                {tableOpen && (
                  <div className="overflow-x-auto rounded-xl border border-border-glass text-[11px] scrollbar-none">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-white/[0.02] border-b border-white/[0.06] text-slate-400 uppercase font-bold text-[9px] tracking-widest">
                          {Object.keys(result.dataTable[0]).map((col) => (
                            <th key={col} className="px-4 py-3.5 font-extrabold">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.03]">
                        {result.dataTable.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-white/[0.01] transition-colors">
                            {Object.values(row).map((val: any, vIdx) => (
                              <td key={vIdx} className="px-4 py-3 text-slate-300 font-semibold">{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </GlassCard>
            )}

            {/* SOURCE GALLERY */}
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
                <Compass className="w-5 h-5 text-primary" />
                Citations & Verification Cards
              </h3>
              <SourceGallery sources={result.sources} />
            </div>

            {/* AI REASONING TIMELINE (Vertical steps) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-page-break">
              {/* Left Column: Timeline */}
              <div className="space-y-4">
                <div
                  onClick={() => setReasoningOpen(!reasoningOpen)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-accent animate-pulse" />
                    Cognitive Trace Timeline
                  </h3>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${reasoningOpen ? "transform rotate-180" : ""}`} />
                </div>
                {reasoningOpen && <ReasoningTimeline timeline={result.timeline} />}
              </div>

              {/* Right Column: Key Findings & Credibility Analysis */}
              <div className="space-y-6">
                <GlassCard hover={false} className="flex flex-col gap-4 border-l-4 border-l-success">
                  <h3 className="font-display font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-white/[0.06] pb-2">
                    <CheckCircle2 className="w-4.5 h-4.5 text-success" />
                    Key Verified Conclusions
                  </h3>
                  <ul className="space-y-3 text-xs text-slate-300">
                    {result.keyFindings.map((finding, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 shrink-0"></span>
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>

                <GlassCard hover={false} className="flex flex-col gap-4 border-l-4 border-l-secondary">
                  <h3 className="font-display font-semibold text-sm text-slate-100 flex items-center gap-2 border-b border-white/[0.06] pb-2">
                    <AlertCircle className="w-4.5 h-4.5 text-secondary" />
                    Credibility & Source Validation
                  </h3>
                  <div className="text-xs text-slate-300 leading-relaxed space-y-3 font-medium">
                    {result.confidenceAnalysis.split("\n\n").map((para, pIdx) => {
                      const boldRegex = /\*\*(.*?)\*\*/g;
                      const parts = [];
                      let lastIndex = 0;
                      let match;
                      
                      while ((match = boldRegex.exec(para)) !== null) {
                        parts.push(para.substring(lastIndex, match.index));
                        parts.push(<strong key={match.index} className="font-bold text-white">{match[1]}</strong>);
                        lastIndex = boldRegex.lastIndex;
                      }
                      parts.push(para.substring(lastIndex));

                      return (
                        <p key={pIdx}>
                          {parts.length > 1 ? parts : para}
                        </p>
                      );
                    })}
                  </div>
                </GlassCard>
              </div>
            </div>

            {/* DETAILED EVIDENCE/REASONING PANEL */}
            <GlassCard hover={false} className="print-page-break">
              <div
                onClick={() => setEvidenceOpen(!evidenceOpen)}
                className="flex items-center justify-between cursor-pointer border-b border-white/[0.06] pb-4 mb-4 select-none"
              >
                <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  Detailed Mathematical Analysis
                </h3>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${evidenceOpen ? "transform rotate-180" : ""}`} />
              </div>
              
              {evidenceOpen && (
                <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-4 select-text">
                  {result.detailedReasoning.split("\n\n").map((block, bIdx) => {
                    if (block.startsWith("### ")) {
                      return <h4 key={bIdx} className="font-display font-semibold text-sm text-slate-100 mt-4 border-l-2 border-primary pl-2">{block.replace("### ", "")}</h4>;
                    }
                    
                    const displayMathRegex = /\\\[([\s\S]*?)\\\]/;
                    const mathMatch = block.match(displayMathRegex);
                    if (mathMatch) {
                      const textParts = block.split(displayMathRegex);
                      return (
                        <div key={bIdx} className="flex flex-col gap-3 my-2">
                          {textParts[0] && <p className="font-medium">{textParts[0]}</p>}
                          <div className="bg-black/35 border border-white/[0.04] p-5 rounded-xl font-mono text-center text-secondary overflow-x-auto text-[11px] shadow-inner">
                            {mathMatch[1].trim()}
                          </div>
                          {textParts[2] && <p className="font-medium">{textParts[2]}</p>}
                        </div>
                      );
                    }

                    const boldRegex = /\*\*(.*?)\*\*/g;
                    const parts = [];
                    let lastIndex = 0;
                    let match;
                    
                    while ((match = boldRegex.exec(block)) !== null) {
                      parts.push(block.substring(lastIndex, match.index));
                      parts.push(<strong key={match.index} className="font-bold text-white">{match[1]}</strong>);
                      lastIndex = boldRegex.lastIndex;
                    }
                    parts.push(block.substring(lastIndex));

                    return (
                      <p key={bIdx} className="font-medium">
                        {parts.length > 1 ? parts : block}
                      </p>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          </div>
        )}
      </main>

      {/* SETTINGS DIALOG MODAL */}
      {showSettings && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/75 backdrop-blur-md z-50 p-4 no-print animate-fade-in">
          <div className="w-full max-w-md bg-[#0a0f1d] border border-border-glass rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-6 flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" />
                Preferences Configuration
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed font-medium">
                Set credentials below. All values are kept client-side inside LocalStorage.
              </p>
            </div>

            {/* Context.dev credentials */}
            <div className="flex flex-col gap-2">
              <label className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                Context.dev Connection Key
              </label>
              <div className="flex items-center gap-2 bg-white/[0.01] border border-border-glass rounded-xl p-3.5 text-xs text-slate-500 font-mono select-none">
                <Lock className="w-4 h-4 shrink-0 text-slate-400" />
                <span>ctxt_secret_b164f474...</span>
                <span className="ml-auto text-[8px] font-bold text-success uppercase border border-success/30 px-2 py-0.5 rounded-full bg-success/10 tracking-wide">
                  ACTIVE
                </span>
              </div>
            </div>

            {/* Custom OpenAI Key */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-[9px] uppercase font-bold tracking-widest text-slate-500">
                  Custom OpenAI Key (Optional)
                </label>
              </div>
              <div className="flex items-center bg-[#050816] border border-border-glass rounded-xl p-2 pr-3">
                <input
                  type={showKey ? "text" : "password"}
                  placeholder="sk-proj-..."
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  className="w-full bg-transparent border-0 ring-0 focus:ring-0 outline-none px-3 py-2 text-xs text-white placeholder-slate-800 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[9px] text-slate-500 leading-relaxed font-medium">
                Enables OpenAI GPT-4o synthesis. If blank, InsightX utilizes its local extraction pipeline to structure results.
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-2 pt-2 justify-end">
              <button
                onClick={handleClearSettings}
                className="py-2.5 px-4 rounded-xl text-xs text-slate-400 hover:bg-white/5 font-semibold transition"
              >
                Clear Key
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="py-2.5 px-4 rounded-xl text-xs text-slate-300 border border-border-glass hover:bg-white/5 font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-xs shadow-md transition"
              >
                Save preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
