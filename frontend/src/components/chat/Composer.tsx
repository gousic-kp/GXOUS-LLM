"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Square, Paperclip, UploadCloud, FileText, X } from "lucide-react";
import { ScaleSpring } from "@/components/motion/ScaleSpring";

interface ComposerProps {
  onSendMessage: (content: string, attachments: File[]) => void;
  isGenerating?: boolean;
  onStopGeneration?: () => void;
}

export const Composer: React.FC<ComposerProps> = ({
  onSendMessage,
  isGenerating = false,
  onStopGeneration,
}) => {
  const [input, setInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if ((!input.trim() && attachments.length === 0) || isGenerating) return;
    onSendMessage(input, attachments);
    setInput("");
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setAttachments((prev) => [...prev, ...droppedFiles]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setAttachments((prev) => [...prev, ...selectedFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="p-4 bg-transparent border-t border-white/10 relative z-10"
    >
      {/* Full Surface Drag & Drop Overlay */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 bg-brand-600/85 text-white flex flex-col items-center justify-center gap-2 z-30 backdrop-blur-2xl border-2 border-dashed border-white/60 m-2 rounded-2xl shadow-2xl"
          >
            <UploadCloud className="w-10 h-10 animate-bounce" />
            <span className="text-base font-semibold">Drop files here for RAG Indexing</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {/* Attachments Preview Bar */}
        {attachments.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {attachments.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-1.5 glass-card rounded-xl text-xs border border-white/15 shadow-md"
              >
                <FileText className="w-3.5 h-3.5 text-brand-400" />
                <span className="max-w-[130px] truncate text-slate-200 font-medium">
                  {file.name}
                </span>
                <button
                  onClick={() => removeAttachment(idx)}
                  className="p-0.5 hover:text-rose-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="relative flex items-end gap-2 glass-panel border border-white/15 dark:border-white/10 rounded-2xl p-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] focus-within:border-brand-500/60 focus-within:ring-2 focus-within:ring-brand-500/25 transition-all">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-brand-400 transition-colors rounded-xl hover:bg-white/10"
            title="Attach file"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Message GXOUS or paste documents for RAG..."
            className="flex-1 bg-transparent text-slate-800 dark:text-slate-100 text-sm placeholder-slate-400 resize-none outline-none py-1.5 px-1 max-h-44 overflow-y-auto"
          />

          {/* Morphing Send / Stop Button */}
          <ScaleSpring hoverScale={1.08} tapScale={0.92}>
            {isGenerating ? (
              <button
                type="button"
                onClick={onStopGeneration}
                className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all border border-rose-400/30"
                title="Stop generation"
              >
                <Square className="w-4 h-4 fill-white" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!input.trim() && attachments.length === 0}
                className="p-2.5 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 disabled:opacity-40 disabled:hover:from-brand-600 text-white shadow-lg shadow-brand-600/30 border border-white/20 transition-all"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </ScaleSpring>
        </div>
      </div>
    </div>
  );
};

