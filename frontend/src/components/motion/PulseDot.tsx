"use client";

import React from "react";
import { motion } from "framer-motion";

interface PulseDotProps {
  status?: "connected" | "reconnecting" | "offline" | "healthy" | "degraded" | "error";
  size?: number;
  className?: string;
}

export const PulseDot: React.FC<PulseDotProps> = ({
  status = "connected",
  size = 8,
  className = "",
}) => {
  const getColor = () => {
    switch (status) {
      case "connected":
      case "healthy":
        return "bg-emerald-500 shadow-emerald-500/50";
      case "reconnecting":
      case "degraded":
        return "bg-amber-500 shadow-amber-500/50";
      case "offline":
      case "error":
        return "bg-rose-500 shadow-rose-500/50";
      default:
        return "bg-emerald-500 shadow-emerald-500/50";
    }
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <motion.span
        animate={{ scale: [1, 1.8, 1], opacity: [0.7, 0, 0.7] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute rounded-full ${getColor()}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      <span
        className={`relative rounded-full ${getColor()} shadow-md`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    </div>
  );
};
