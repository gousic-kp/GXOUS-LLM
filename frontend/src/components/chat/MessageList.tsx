"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Message } from "@/store/useAppStore";
import { StreamText } from "@/components/motion/StreamText";
import { Bot, User, Copy, RotateCcw, ArrowDown, Check } from "lucide-react";

interface MessageListProps {
  messages: Message[];
  isGenerating?: boolean;
  onRegenerate?: () => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isGenerating = false,
  onRegenerate,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isUp = scrollHeight - scrollTop - clientHeight > 100;
    setShowScrollBottom(isUp);
  };

  useEffect(() => {
    if (!showScrollBottom) {
      scrollToBottom();
    }
  }, [messages, showScrollBottom]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 relative"
    >
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-8 select-none">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-500 to-purple-600 flex items-center justify-center shadow-xl shadow-brand-500/20 mb-4 animate-float">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            Welcome to GXOUS AI Studio
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2">
            Ask any question, generate code, explore local & cloud models, or index documents for instant RAG responses.
          </p>
        </div>
      ) : (
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={msg.id || idx}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center shrink-0 shadow-md">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}

                <div className={`group relative max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                  isUser
                    ? "bg-brand-600 text-white rounded-br-none"
                    : "bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-bl-none"
                }`}>
                  {/* Streaming Content / Markdown */}
                  <StreamText
                    content={msg.content}
                    isStreaming={msg.isStreaming}
                  />

                  {/* Micro-action Bar on Hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-7 right-2 flex items-center gap-1 bg-slate-800 text-slate-200 text-xs px-2 py-1 rounded-md shadow-md border border-slate-700">
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="p-1 hover:text-brand-400 transition-colors"
                      title="Copy content"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {!isUser && onRegenerate && (
                      <button
                        onClick={onRegenerate}
                        className="p-1 hover:text-brand-400 transition-colors"
                        title="Regenerate response"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center shrink-0 shadow-md">
                    <User className="w-5 h-5 text-slate-200" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      )}

      {/* AI is Typing / Waveform Indicator */}
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 text-slate-400 text-xs py-2"
        >
          <div className="w-7 h-7 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
            <Bot className="w-4 h-4 text-brand-400" />
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          <span className="font-mono">GXOUS is generating...</span>
        </motion.div>
      )}

      <div ref={messagesEndRef} />

      {/* Animated "Jump to Latest" Pill */}
      <AnimatePresence>
        {showScrollBottom && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            onClick={scrollToBottom}
            className="fixed bottom-24 right-8 bg-brand-600 hover:bg-brand-500 text-white text-xs px-3.5 py-2 rounded-full shadow-xl flex items-center gap-1.5 transition-colors z-20 font-medium"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Latest Messages</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
