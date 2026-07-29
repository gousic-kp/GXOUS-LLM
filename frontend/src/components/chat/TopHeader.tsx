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
    <header className="h-16 glass-panel border-b border-white/10 dark:border-white/10 px-6 flex items-center justify-between z-10 transition-colors shadow-lg shadow-black/5">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-white/10 backdrop-blur-md transition-all border border-transparent hover:border-white/10"
          title="Toggle Sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-tr from-brand-500 to-purple-600 shadow-md shadow-brand-500/20">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-sm">
            GXOUS
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-500 dark:text-brand-300 font-mono font-semibold tracking-wider">
            PRO GLASS
          </span>
        </div>

        {/* Model Selector Dropdown */}
        <div className="relative ml-4">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="appearance-none glass-input text-slate-800 dark:text-slate-100 text-xs font-semibold py-2 pl-9 pr-8 rounded-xl hover:border-brand-500/50 transition-all cursor-pointer focus:outline-none shadow-sm"
          >
            {availableModels.map((m) => (
              <option key={m.id} value={m.id} className="bg-slate-900 text-slate-100 py-1">
                {m.display_name} ({m.provider})
              </option>
            ))}
          </select>
          <Cpu className="w-3.5 h-3.5 text-brand-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        {/* Live Token Counter */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono glass-card px-3.5 py-1.5 rounded-full">
          <span className="text-slate-400">Tokens:</span>
          <AnimatedCounter value={liveTokenCount.total} className="font-bold text-brand-500 dark:text-brand-300" />
        </div>

        {/* Live WebSocket Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full glass-card">
          <PulseDot status={wsStatus} size={7} />
          <span className="text-xs font-semibold capitalize text-slate-600 dark:text-slate-300 tracking-wide">
            {wsStatus}
          </span>
        </div>

        {/* Dark/Light Mode Theme Switcher */}
        <ScaleSpring hoverScale={1.1} tapScale={0.9}>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-white/10 backdrop-blur-md border border-transparent hover:border-white/10 transition-all"
            title="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>
        </ScaleSpring>
      </div>
    </header>
  );
};

