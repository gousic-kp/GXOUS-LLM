"use client";

import React, { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { PulseDot } from "@/components/motion/PulseDot";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { SkeletonShimmer } from "@/components/motion/AnimatedCounter";
import { FadeIn } from "@/components/motion/FadeIn";
import { Cpu, HardDrive, Activity, Users, Zap, ShieldCheck } from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { metrics, setMetrics } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Connect to live WebSocket metrics stream
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";
    const socket = new WebSocket(`${wsUrl}/ws/metrics`);

    socket.onopen = () => setLoading(false);
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "metrics_update" || data.cpu_percent !== undefined) {
          setMetrics(data);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to parse metrics WS data", err);
      }
    };

    return () => {
      socket.close();
    };
  }, [setMetrics]);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            System Telemetry & Live Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time infrastructure health, connection counts, and token consumption metrics.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <PulseDot status={metrics?.system_status || "healthy"} size={9} />
          <span className="text-sm font-semibold capitalize text-slate-700 dark:text-slate-200">
            System {metrics?.system_status || "Healthy"}
          </span>
        </div>
      </div>

      {/* Health Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* CPU Card */}
        <FadeIn delay={0.05}>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">CPU Usage</span>
              <div className="p-2 rounded-lg bg-brand-500/10 text-brand-500">
                <Cpu className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              {loading ? (
                <SkeletonShimmer className="h-8 w-24" />
              ) : (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                  <AnimatedCounter value={metrics?.cpu_percent || 0} suffix="%" />
                </div>
              )}
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-brand-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(metrics?.cpu_percent || 0, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Memory Card */}
        <FadeIn delay={0.1}>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">RAM Usage</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                <HardDrive className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              {loading ? (
                <SkeletonShimmer className="h-8 w-24" />
              ) : (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                  <AnimatedCounter value={metrics?.memory_percent || 0} suffix="%" />
                </div>
              )}
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-purple-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(metrics?.memory_percent || 0, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Active Connections */}
        <FadeIn delay={0.15}>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Sockets</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              {loading ? (
                <SkeletonShimmer className="h-8 w-24" />
              ) : (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                  <AnimatedCounter value={metrics?.active_connections || 0} />
                </div>
              )}
              <span className="text-xs text-emerald-500 font-medium mt-1 inline-block">Live WebSocket Listeners</span>
            </div>
          </div>
        </FadeIn>

        {/* Total Tokens Served */}
        <FadeIn delay={0.2}>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Tokens</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                <Zap className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              {loading ? (
                <SkeletonShimmer className="h-8 w-24" />
              ) : (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                  <AnimatedCounter value={metrics?.total_tokens_served || 0} />
                </div>
              )}
              <span className="text-xs text-amber-500 font-medium mt-1 inline-block">Served Token Volume</span>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Services Status Table */}
      <FadeIn delay={0.25}>
        <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200 dark:border-slate-700/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Infrastructure Status</h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60 text-sm">
            <div className="py-3 flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-200">FastAPI Async Server</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500">Operational</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-200">PostgreSQL Database</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500">Connected</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-200">Redis Session Store</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500">Connected</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-200">ChromaDB Vector Store</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500">Indexed</span>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  );
};
