"use client";

import React, { useEffect, useRef } from "react";
import { motion, animate } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 0.8,
  className = "",
  prefix = "",
  suffix = "",
}) => {
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const startVal = parseFloat(node.textContent?.replace(/[^0-9.-]/g, "") || "0");
    const controls = animate(startVal, value, {
      duration,
      ease: "easeOut",
      onUpdate(latest) {
        node.textContent = `${prefix}${latest.toLocaleString(undefined, { maximumFractionDigits: 1 })}${suffix}`;
      },
    });

    return () => controls.stop();
  }, [value, duration, prefix, suffix]);

  return <span ref={nodeRef} className={className}>{`${prefix}${value}${suffix}`}</span>;
};

export const SkeletonShimmer: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div
      className={`relative overflow-hidden bg-slate-200 dark:bg-slate-800 rounded-md ${className}`}
    >
      <motion.div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 dark:via-slate-700/40 to-transparent"
        animate={{ translateX: ["-100%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
};
