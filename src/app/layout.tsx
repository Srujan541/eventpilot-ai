import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventPilot AI | The Agent Trio – AI Event Planner",
  description:
    "Autonomous three-agent AI event planning command center powered by Mastermind, Workhorse, and Devil's Advocate on Gemini.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="ep-bg-grid min-h-full flex flex-col bg-[#0B1120] text-slate-50 selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
