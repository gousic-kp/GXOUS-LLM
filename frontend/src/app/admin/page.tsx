"use client";

import React from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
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
        <span className="font-semibold text-sm text-brand-400 font-mono">GXOUS Telemetry Panel</span>
      </header>

      <main className="flex-1 overflow-y-auto">
        <AdminDashboard />
      </main>
    </div>
  );
}
