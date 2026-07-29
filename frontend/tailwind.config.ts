import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f4ff",
          100: "#e0e9ff",
          200: "#c7d7fe",
          300: "#a4bcfd",
          400: "#7c98fb",
          500: "#5d6bf6",
          600: "#4446eb",
          700: "#3534d0",
          800: "#2d2ca8",
          900: "#2a2a85",
          950: "#18184f",
        },
        dark: {
          bg: "#090d16",
          surface: "#111827",
          card: "#1f293d",
          border: "#2e3b52",
          hover: "#28354a",
        },
        light: {
          bg: "#f8fafc",
          surface: "#ffffff",
          card: "#f1f5f9",
          border: "#e2e8f0",
          hover: "#e2e8f0",
        },
      },
      animation: {
        "pulse-glow": "pulseGlow 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "spin-slow": "spin 12s linear infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 8px rgba(93, 107, 246, 0.6))" },
          "50%": { opacity: "0.4", filter: "drop-shadow(0 0 2px rgba(93, 107, 246, 0.2))" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
