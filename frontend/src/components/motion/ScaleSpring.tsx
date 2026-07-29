"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";

interface ScaleSpringProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  hoverScale?: number;
  tapScale?: number;
}

export const ScaleSpring: React.FC<ScaleSpringProps> = ({
  children,
  className = "",
  hoverScale = 1.03,
  tapScale = 0.96,
  ...props
}) => {
  return (
    <motion.div
      whileHover={{ scale: hoverScale }}
      whileTap={{ scale: tapScale }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};
