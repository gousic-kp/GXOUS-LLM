import "./globals.css";
import type { Metadata } from "next";
import { AmbientBackground } from "@/components/motion/AmbientBackground";

export const metadata: Metadata = {
  title: "GXOUS | OpenLLM Studio AI Platform",
  description: "ChatGPT-quality open-source AI platform supporting local & cloud LLMs with fluid motion UI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100 selection:bg-brand-500 selection:text-white">
        <AmbientBackground />
        <div className="relative z-10 flex flex-col h-screen overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
