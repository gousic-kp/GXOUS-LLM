"use client";

import React, { useEffect, useRef } from "react";

export const AmbientBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Dynamic particles for constellation / starry glass effect
    const particleCount = 42;
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
    }> = [];

    const colors = [
      "rgba(99, 102, 241, ",  // Indigo
      "rgba(168, 85, 247, ",  // Purple
      "rgba(6, 182, 212, ",   // Cyan
      "rgba(236, 72, 153, ",  // Pink
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 0.8,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.4 + 0.15,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw floating particles
      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.fill();

        // Connect nearby particles with subtle glass filaments
        for (let j = i + 1; j < particleCount; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - dist / 110) * 0.08})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="ambient-bg">
      {/* Aurora Mesh Glow Orbs */}
      <div className="aurora-orb w-[650px] h-[650px] -top-32 -left-32 bg-gradient-to-tr from-indigo-600/40 via-purple-600/30 to-pink-500/20 animate-float-slow" />
      <div className="aurora-orb w-[750px] h-[750px] -bottom-48 -right-32 bg-gradient-to-tl from-cyan-500/30 via-indigo-600/30 to-purple-800/30 animate-float-reverse" />
      <div className="aurora-orb w-[500px] h-[500px] top-1/3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-700/20 via-pink-600/20 to-indigo-500/20 animate-float-slow" />

      {/* Canvas for floating stars / dust filaments */}
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

