"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cog,
  GitBranch,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import type { AgentIdentifier, EventPlanResult } from "@/lib/schemas/event";

export type LiveAgentStateMap = Record<
  AgentIdentifier,
  {
    status: "idle" | "running" | "completed" | "warning" | "revised";
    message: string;
    durationMs?: number;
  }
>;

interface AgentExecutionPanelProps {
  plan: EventPlanResult;
  isGenerating: boolean;
  liveAgentStates: LiveAgentStateMap;
}

const AGENT_META: Array<{
  id: AgentIdentifier;
  name: string;
  role: string;
  description: string;
  icon: typeof BrainCircuit;
  accent: string;
}> = [
  {
    id: "MASTERMIND",
    name: "MASTERMIND",
    role: "Strategic Architect",
    description: "Breaks the event into tasks, priorities, and dependency paths.",
    icon: BrainCircuit,
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    id: "WORKHORSE",
    name: "WORKHORSE",
    role: "Operations & Budget Builder",
    description:
      "Builds the run-of-show timeline, INR budget split, and execution checklist.",
    icon: Cog,
    accent: "text-sky-400 border-sky-500/30 bg-sky-500/10",
  },
  {
    id: "DEVILS_ADVOCATE",
    name: "DEVIL'S ADVOCATE",
    role: "Adversarial Auditor",
    description:
      "Hunts budget overruns, schedule collisions, and missing tasks; demands revisions.",
    icon: ShieldAlert,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
];

export function AgentExecutionPanel({
  plan,
  isGenerating,
  liveAgentStates,
}: AgentExecutionPanelProps) {
  const [showDependencies, setShowDependencies] = useState(false);

  const traceMap = new Map(plan.agentTrace.map((t) => [t.agent, t]));
  const revisionState = liveAgentStates.REVISION_SYNC;
  const revisionTrace = traceMap.get("REVISION_SYNC");

  return (
    <section
      aria-labelledby="agent-execution-heading"
      className="ep-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="agent-execution-heading"
              className="text-base font-semibold text-white sm:text-lg"
            >
              Agent Execution Status
            </h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                plan.mode === "gemini"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-300"
              }`}
            >
              {isGenerating
                ? "Live Orchestration"
                : plan.mode === "gemini"
                  ? `Gemini (${plan.modelUsed})`
                  : "Demo Fallback Mode"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {isGenerating
              ? "Streaming multi-agent reasoning & adversarial verification..."
              : plan.fallbackReason ||
                "All three agents collaborated and verified the active event plan."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowDependencies((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-300"
        >
          <GitBranch className="h-3.5 w-3.5 text-amber-400" />
          <span>
            {showDependencies ? "Hide" : "Inspect"} Mastermind Task Graph (
            {plan.mastermind.tasks.length})
          </span>
          {showDependencies ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Three Agent Trio Cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {AGENT_META.map((meta) => {
          const Icon = meta.icon;
          const live = liveAgentStates[meta.id];
          const trace = traceMap.get(meta.id);
          const status = isGenerating
            ? live.status
            : trace?.status ?? "completed";
          const summaryText = isGenerating
            ? live.message
            : trace?.summary ?? meta.description;
          const duration = isGenerating ? live.durationMs : trace?.durationMs;

          const isRunning = status === "running";
          const isWarning = status === "warning";

          return (
            <div
              key={meta.id}
              className={`relative overflow-hidden rounded-xl border p-4 transition-all ${
                isRunning
                  ? "border-amber-400/60 bg-amber-500/[0.06] shadow-lg shadow-amber-500/10"
                  : isWarning
                    ? "border-rose-500/35 bg-slate-900/80"
                    : "border-slate-800 bg-slate-900/75"
              }`}
            >
              {isRunning && (
                <div className="ep-shimmer-bar absolute inset-x-0 top-0 h-1" />
              )}

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${meta.accent}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-white">
                      {meta.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">{meta.role}</p>
                  </div>
                </div>

                {/* Status Badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isRunning
                      ? "bg-amber-500/20 text-amber-300"
                      : isWarning
                        ? "bg-rose-500/15 text-rose-300"
                        : status === "idle"
                          ? "bg-slate-800 text-slate-400"
                          : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {isRunning ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : isWarning ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : status === "idle" ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  <span>
                    {isRunning
                      ? "Running"
                      : isWarning
                        ? "Flagged Issues"
                        : status === "idle"
                          ? "Queued"
                          : "Complete"}
                  </span>
                </span>
              </div>

              <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-300">
                {summaryText}
              </p>

              {!isGenerating && trace && trace.highlights.length > 0 && (
                <ul className="mt-3 space-y-1 border-t border-slate-800/80 pt-2.5">
                  {trace.highlights.slice(0, 2).map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-1.5 text-[11px] text-slate-400"
                    >
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                      <span className="line-clamp-1">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {typeof duration === "number" && duration > 0 && (
                <p className="mt-2 font-mono text-[10px] text-slate-500">
                  Latency: {(duration / 1000).toFixed(2)}s
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Revision Sync Bar */}
      {(plan.revisionApplied.triggered ||
        (isGenerating && revisionState.status !== "idle")) && (
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <RefreshCw
              className={`mt-0.5 h-4 w-4 shrink-0 text-amber-400 ${
                isGenerating && revisionState.status === "running"
                  ? "animate-spin"
                  : ""
              }`}
            />
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Collaborative Correction Loop:{" "}
                {isGenerating
                  ? revisionState.message
                  : "Devil's Advocate → Workhorse Revision Synced"}
              </p>
              {!isGenerating && (
                <p className="mt-0.5 text-xs text-slate-300">
                  {revisionTrace?.summary ?? plan.revisionApplied.summary}
                </p>
              )}
            </div>
          </div>
          {!isGenerating && (
            <span className="shrink-0 self-start rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300 sm:self-center">
              {plan.revisionApplied.changesApplied.length} Fixes Applied
            </span>
          )}
        </div>
      )}

      {/* Expandable Mastermind Task & Dependency Graph */}
      {showDependencies && (
        <div className="ep-animate-in mt-4 rounded-xl border border-slate-800 bg-[#0B1120]/85 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Mastermind Task Breakdown &amp; Dependencies
              </h3>
              <p className="text-xs text-amber-300/90">
                Critical Path: {plan.mastermind.criticalPathInsight}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {plan.mastermind.tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                      {task.id}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {task.phase}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      task.priority === "Critical"
                        ? "bg-rose-500/15 text-rose-300"
                        : task.priority === "High"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-white">
                  {task.title}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {task.rationale}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Owner:{" "}
                    <strong className="font-medium text-slate-200">
                      {task.ownerRole}
                    </strong>{" "}
                    • {task.estimatedDurationHours}h
                  </span>
                  <span className="font-mono text-[10px] text-sky-300">
                    {task.dependencies.length > 0
                      ? `Deps: ${task.dependencies.join(", ")}`
                      : "Root Task"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
