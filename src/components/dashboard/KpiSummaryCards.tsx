"use client";

import {
  Bot,
  CalendarRange,
  CheckSquare,
  IndianRupee,
  TrendingUp,
} from "lucide-react";
import type { EventPlanResult } from "@/lib/schemas/event";
import {
  formatCompactInr,
  formatIndianNumber,
  formatInr,
} from "@/lib/utils/format";

interface KpiSummaryCardsProps {
  plans: EventPlanResult[];
  isGenerating: boolean;
  activeAgentLabel?: string;
}

export function KpiSummaryCards({
  plans,
  isGenerating,
  activeAgentLabel,
}: KpiSummaryCardsProps) {
  const totalEvents = plans.length;
  const totalBudgetManaged = plans.reduce(
    (sum, p) => sum + p.input.budgetInr,
    0
  );
  const totalGuests = plans.reduce(
    (sum, p) => sum + p.input.expectedGuests,
    0
  );

  const allChecklistItems = plans.flatMap((p) => p.workhorse.checklist);
  const completedTasks = allChecklistItems.filter((item) => item.completed).length;
  const totalTasks = allChecklistItems.length;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const cards = [
    {
      label: "Total Events",
      value: String(totalEvents),
      subtext: `${formatIndianNumber(totalGuests)} total guests planned`,
      icon: CalendarRange,
      accentClass: "text-amber-400 bg-amber-500/12 border-amber-500/25",
      highlight: false,
    },
    {
      label: "Budget Managed",
      value: formatCompactInr(totalBudgetManaged),
      subtext: `${formatInr(totalBudgetManaged)} across portfolio`,
      icon: IndianRupee,
      accentClass: "text-emerald-400 bg-emerald-500/12 border-emerald-500/25",
      highlight: true,
    },
    {
      label: "Tasks Completed",
      value: `${completedTasks} / ${totalTasks}`,
      subtext: `${completionPct}% operational readiness`,
      icon: CheckSquare,
      accentClass: "text-sky-400 bg-sky-500/12 border-sky-500/25",
      progress: completionPct,
      highlight: false,
    },
    {
      label: "Active Agents",
      value: isGenerating ? "3 Running" : "3 / 3 Online",
      subtext: isGenerating
        ? activeAgentLabel || "Collaborating on event plan..."
        : "Mastermind • Workhorse • Devil's Advocate",
      icon: Bot,
      accentClass: isGenerating
        ? "text-amber-300 bg-amber-500/20 border-amber-400/50 animate-pulse"
        : "text-violet-300 bg-violet-500/12 border-violet-500/25",
      highlight: false,
    },
  ];

  return (
    <section aria-label="Portfolio key metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              style={{ animationDelay: `${index * 60}ms` }}
              className={`ep-animate-in group relative overflow-hidden rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 ${
                card.highlight ? "ep-card-accent" : "ep-card hover:border-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accentClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="truncate text-xs text-slate-400">{card.subtext}</p>
                {card.highlight && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                    <TrendingUp className="h-3 w-3" />
                    INR
                  </span>
                )}
              </div>

              {typeof card.progress === "number" && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-sky-400 transition-all duration-500"
                    style={{ width: `${card.progress}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
