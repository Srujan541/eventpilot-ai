"use client";

import { useState } from "react";
import {
  Calendar,
  Download,
  IndianRupee,
  LayoutGrid,
  Users,
} from "lucide-react";
import type { EventPlanResult } from "@/lib/schemas/event";
import { formatEventDate, formatIndianNumber, formatInr } from "@/lib/utils/format";
import {
  AgentExecutionPanel,
  type LiveAgentStateMap,
} from "./AgentExecutionPanel";
import { BudgetSection } from "./BudgetSection";
import { ChecklistSection } from "./ChecklistSection";
import { RiskReportSection } from "./RiskReportSection";
import { TimelineSection } from "./TimelineSection";

interface ResultsDashboardProps {
  plan: EventPlanResult;
  isGenerating: boolean;
  liveAgentStates: LiveAgentStateMap;
  onToggleChecklistItem: (planId: string, itemId: string) => void;
  onAddChecklistItem: (planId: string, title: string) => void;
}

type ViewTab = "all" | "timeline" | "budget" | "checklist" | "risks";

export function ResultsDashboard({
  plan,
  isGenerating,
  liveAgentStates,
  onToggleChecklistItem,
  onAddChecklistItem,
}: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>("all");

  function handleExportPlan() {
    const payload = JSON.stringify(plan, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${plan.input.eventName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-eventpilot-plan.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Active Event Hero Summary Strip */}
      <div className="ep-card-accent rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                {plan.input.eventType}
              </span>
              <span className="rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                {plan.mode === "gemini"
                  ? `Synthesized via ${plan.modelUsed}`
                  : "Demo Engine Blueprint"}
              </span>
            </div>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {plan.input.eventName}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                {formatEventDate(plan.input.date)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <IndianRupee className="h-3.5 w-3.5 text-amber-400" />
                {formatInr(plan.input.budgetInr)} Budget
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Users className="h-3.5 w-3.5 text-amber-400" />
                {formatIndianNumber(plan.input.expectedGuests)} Guests
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-xl border border-slate-700/80 bg-[#0B1120]/85 p-1">
              {(
                [
                  { id: "all", label: "Full Command View" },
                  { id: "timeline", label: "Timeline" },
                  { id: "budget", label: "Budget" },
                  { id: "checklist", label: "Checklist" },
                  { id: "risks", label: "Risk Report" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.id === "all" && <LayoutGrid className="h-3.5 w-3.5" />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportPlan}
              title="Download structured JSON blueprint"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-300"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Agent Execution Status (Always Visible) */}
      <AgentExecutionPanel
        plan={plan}
        isGenerating={isGenerating}
        liveAgentStates={liveAgentStates}
      />

      {/* Focused or Full Command View */}
      {activeTab === "all" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <BudgetSection plan={plan} />
            </div>
            <div className="xl:col-span-5">
              <ChecklistSection
                plan={plan}
                onToggleItem={onToggleChecklistItem}
                onAddItem={onAddChecklistItem}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <TimelineSection plan={plan} />
            </div>
            <div className="xl:col-span-7">
              <RiskReportSection plan={plan} />
            </div>
          </div>
        </div>
      )}

      {activeTab === "timeline" && <TimelineSection plan={plan} />}
      {activeTab === "budget" && <BudgetSection plan={plan} />}
      {activeTab === "checklist" && (
        <ChecklistSection
          plan={plan}
          onToggleItem={onToggleChecklistItem}
          onAddItem={onAddChecklistItem}
        />
      )}
      {activeTab === "risks" && <RiskReportSection plan={plan} />}
    </div>
  );
}
