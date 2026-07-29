"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";
import "highlight.js/styles/atom-one-dark.css";

interface StreamTextProps {
  content: string;
  isStreaming?: boolean;
  className?: string;
}

export const StreamText: React.FC<StreamTextProps> = ({
  content,
  isStreaming = false,
  className = "",
}) => {
  return (
    <div className={`prose dark:prose-invert max-w-none break-words ${isStreaming ? "streaming-cursor" : ""} ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeHighlight, rehypeKatex]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const language = match ? match[1] : "";
            if (!inline && match) {
              return (
                <div className="relative group my-3 rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shadow-md">
                  <div className="flex items-center justify-between px-4 py-1.5 bg-slate-800/80 text-xs text-slate-300 font-mono border-b border-slate-700">
                    <span>{language}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ""))}
                      className="px-2 py-0.5 rounded bg-slate-700/60 hover:bg-slate-600 text-slate-200 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm leading-relaxed font-mono">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                </div>
              );
            }
            return (
              <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-brand-600 dark:text-brand-300 font-mono text-sm" {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
