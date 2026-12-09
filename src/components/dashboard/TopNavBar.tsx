"use client";

import {
  Bot,
  ChevronDown,
  Plus,
  Sparkles,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { EventPlanResult } from "@/lib/schemas/event";
import { formatCompactInr, formatEventDate } from "@/lib/utils/format";

interface TopNavBarProps {
  plans: EventPlanResult[];
  activePlanId: string;
  onSelectPlan: (id: string) => void;
  onDeletePlan: (id: string) => void;
  onFocusCreateForm: () => void;
  geminiConfigured: boolean | null;
  isGenerating: boolean;
}

export function TopNavBar({
  plans,
  activePlanId,
  onSelectPlan,
  onDeletePlan,
  onFocusCreateForm,
  geminiConfigured,
  isGenerating,
}: TopNavBarProps) {
  const activePlan = plans.find((p) => p.id === activePlanId) ?? plans[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
            <Bot className="h-5 w-5 stroke-[2.3]" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#0B1120] bg-amber-400" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">
                EventPilot <span className="text-amber-400">AI</span>
              </span>
              <span className="hidden rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300 sm:inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                The Agent Trio
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Multi-Agent Event Architecture &amp; Risk Command Center
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Runtime Gemini API Status */}
          <div
            title={
              geminiConfigured
                ? "Server GEMINI_API_KEY detected for live three-agent synthesis"
                : "Running deterministic demo engine when GEMINI_API_KEY is unset"
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              geminiConfigured === null
                ? "border-slate-700/80 bg-slate-900/80 text-slate-400"
                : geminiConfigured
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            {geminiConfigured ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">
              {geminiConfigured === null
                ? "Checking AI Engine..."
                : geminiConfigured
                  ? "Gemini Live Ready"
                  : "Demo Engine Active"}
            </span>
            <span className="md:hidden">
              {geminiConfigured ? "Gemini" : "Demo"}
            </span>
          </div>

          {/* Active Event Switcher */}
          {plans.length > 0 && activePlan && (
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">
              <div className="relative flex items-center">
                <select
                  aria-label="Select planned event"
                  value={activePlan.id}
                  onChange={(e) => onSelectPlan(e.target.value)}
                  disabled={isGenerating}
                  className="appearance-none bg-transparent py-1 pl-2.5 pr-7 text-xs font-medium text-slate-200 focus:outline-none disabled:opacity-50"
                >
                  {plans.map((plan) => (
                    <option
                      key={plan.id}
                      value={plan.id}
                      className="bg-slate-900 text-slate-100"
                    >
                      {plan.input.eventName} (
                      {formatCompactInr(plan.input.budgetInr)} •{" "}
                      {formatEventDate(plan.input.date)})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
              </div>

              {plans.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeletePlan(activePlan.id)}
                  disabled={isGenerating}
                  title="Remove selected event from workspace"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Scroll/Focus New Event CTA */}
          <button
            type="button"
            onClick={onFocusCreateForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>New Event</span>
          </button>
        </div>
      </div>
    </header>
  );
}
