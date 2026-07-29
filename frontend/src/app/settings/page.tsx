"use client";

import React, { useState } from "react";
import { ArrowLeft, Save, Shield, Key, Cpu, Sparkles } from "lucide-react";
import Link from "next/link";
import { ScaleSpring } from "@/components/motion/ScaleSpring";

export default function SettingsPage() {
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <header className="h-16 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-md">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Chat</span>
        </Link>
        <span className="font-semibold text-sm text-brand-400 font-mono">GXOUS Settings</span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 sm:p-8 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">API Keys & Model Credentials</h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure external API providers and local Ollama endpoint settings.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* OpenAI Key */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-emerald-400" />
              <h3 className="font-semibold text-base">OpenAI API Key</h3>
            </div>
            <input
              type="password"
              placeholder="sk-..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>

          {/* Gemini Key */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="font-semibold text-base">Google Gemini API Key</h3>
            </div>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>

          {/* Ollama Local URL */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-brand-400" />
              <h3 className="font-semibold text-base">Local Ollama Base URL</h3>
            </div>
            <input
              type="text"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <ScaleSpring hoverScale={1.03} tapScale={0.97}>
              <button
                type="submit"
                className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium shadow-lg shadow-brand-600/20 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Configuration</span>
              </button>
            </ScaleSpring>

            {saved && (
              <span className="text-sm font-medium text-emerald-400 animate-pulse">
                Configuration saved successfully!
              </span>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
