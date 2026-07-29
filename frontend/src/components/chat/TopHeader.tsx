"use client";

import React from "react";
import { useAppStore } from "@/store/useAppStore";
import { PulseDot } from "@/components/motion/PulseDot";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { ScaleSpring } from "@/components/motion/ScaleSpring";
import { Sun, Moon, Sparkles, Cpu, ChevronDown } from "lucide-react";

interface TopHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const {
    theme,
    toggleTheme,
    wsStatus,
    selectedModel,
    setSelectedModel,
    availableModels,
    liveTokenCount,
  } = useAppStore();

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md px-6 flex items-center justify-between z-10 transition-colors">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500 animate-pulse-glow" />
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-brand-500 to-purple-500 bg-clip-text text-transparent">
            GXOUS
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 font-mono font-medium">
            v2.0
          </span>
        </div>

        {/* Model Selector Dropdown */}
        <div className="relative ml-4">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="appearance-none bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium py-1.5 pl-9 pr-8 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            {availableModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.display_name} ({m.provider})
              </option>
            ))}
          </select>
          <Cpu className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Live Token Counter */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
          <span className="text-slate-400">Tokens:</span>
          <AnimatedCounter value={liveTokenCount.total} className="font-semibold text-brand-600 dark:text-brand-400" />
        </div>

        {/* Live WebSocket Status Indicator */}
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
          <PulseDot status={wsStatus} size={7} />
          <span className="text-xs font-medium capitalize text-slate-600 dark:text-slate-300">
            {wsStatus}
          </span>
        </div>

        {/* Dark/Light Mode Theme Switcher */}
        <ScaleSpring hoverScale={1.1} tapScale={0.9}>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>
        </ScaleSpring>
      </div>
    </header>
  );
};
