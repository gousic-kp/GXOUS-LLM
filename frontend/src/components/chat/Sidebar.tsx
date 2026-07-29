"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { ScaleSpring } from "@/components/motion/ScaleSpring";
import { Plus, Search, MessageSquare, Trash2, LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";

interface SidebarProps {
  isOpen: boolean;
  onNewChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onNewChat }) => {
  const { conversations, activeConversationId, setActiveConversationId, setConversations } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setConversations(conversations.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 280 : 0, opacity: isOpen ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-full glass-panel border-r border-white/10 text-slate-100 flex flex-col overflow-hidden select-none z-20 shrink-0"
    >
      <div className="p-4 border-b border-white/10 flex flex-col gap-3">
        {/* New Chat Button */}
        <ScaleSpring hoverScale={1.02} tapScale={0.97}>
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-brand-600/30 border border-white/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="tracking-wide text-xs uppercase">New Conversation</span>
          </button>
        </ScaleSpring>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 glass-input rounded-xl text-xs text-slate-200 placeholder-slate-400 focus:outline-none transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5">
        <AnimatePresence initial={false}>
          {filteredConversations.length === 0 ? (
            <p className="text-xs text-slate-400/70 text-center py-6 font-mono">No chats found</p>
          ) : (
            filteredConversations.map((chat) => {
              const isActive = chat.id === activeConversationId;
              return (
                <motion.div
                  key={chat.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  onClick={() => setActiveConversationId(chat.id)}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl text-xs cursor-pointer transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-brand-600/30 via-purple-600/20 to-transparent text-brand-300 font-semibold border border-brand-500/40 shadow-lg shadow-brand-500/10 backdrop-blur-md"
                      : "text-slate-300 hover:bg-white/10 dark:hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-brand-400 drop-shadow-[0_0_6px_rgba(129,140,248,0.6)]" : "text-slate-400"}`} />
                    <span className="truncate text-xs">{chat.title}</span>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, chat.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 transition-all rounded-md hover:bg-white/10"
                    title="Delete Chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Nav Links */}
      <div className="p-3 border-t border-white/10 space-y-1 text-xs">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
        >
          <LayoutDashboard className="w-4 h-4 text-purple-400" />
          <span>Admin Telemetry</span>
        </Link>

        <Link
          href="/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
        >
          <Settings className="w-4 h-4 text-emerald-400" />
          <span>Settings</span>
        </Link>
      </div>
    </motion.aside>
  );
};

