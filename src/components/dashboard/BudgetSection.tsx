"use client";

import { useState } from "react";
import {
  IndianRupee,
  PiggyBank,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from "lucide-react";
import type { EventPlanResult } from "@/lib/schemas/event";
import { formatCompactInr, formatInr } from "@/lib/utils/format";

interface BudgetSectionProps {
  plan: EventPlanResult;
}

const SLICE_COLORS = [
  "#F59E0B", // Amber
  "#38BDF8", // Sky
  "#10B981", // Emerald
  "#A78BFA", // Violet
  "#FB7185", // Rose
  "#60A5FA", // Blue
  "#FBBF24", // Gold
];

export function BudgetSection({ plan }: BudgetSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  const totalBudget = plan.input.budgetInr;
  const { budgetBreakdown, totalAllocatedInr, contingencyReserveInr } =
    plan.workhorse;
  const remainingBudgetInr = totalBudget - totalAllocatedInr;
  const isOverBudget = remainingBudgetInr < 0;
  const utilizationPct =
    totalBudget > 0
      ? Math.min(100, Math.round((totalAllocatedInr / totalBudget) * 100))
      : 0;

  // Compute SVG donut chart rings
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const baseTotal = Math.max(totalBudget, totalAllocatedInr, 1);

  const segments = budgetBreakdown.reduce<
    Array<{
      id: string;
      category: string;
      allocatedInr: number;
      pctOfCap: number;
      color: string;
      dashLength: number;
      offset: number;
    }>
  >((acc, item, index) => {
    const prevOffset =
      acc.length > 0
        ? acc[acc.length - 1].offset + acc[acc.length - 1].dashLength
        : 0;
    const fraction = item.allocatedInr / baseTotal;
    const dashLength = Math.max(0, fraction * circumference);

    acc.push({
      id: item.id,
      category: item.category,
      allocatedInr: item.allocatedInr,
      pctOfCap: Number(((item.allocatedInr / totalBudget) * 100).toFixed(1)),
      color: SLICE_COLORS[index % SLICE_COLORS.length],
      dashLength,
      offset: prevOffset,
    });
    return acc;
  }, []);

  const activeCategory =
    budgetBreakdown.find((b) => b.id === selectedCategoryId) ?? null;

  return (
    <div className="ep-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <IndianRupee className="h-4.5 w-4.5 text-amber-400" />
            <span>Budget Visualization &amp; Remaining Balance</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            INR breakdown calibrated for {plan.input.expectedGuests} guests (~
            {formatInr(Math.round(totalBudget / plan.input.expectedGuests))}
            /guest cap)
          </p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium ${
            isOverBudget
              ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
              : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {isOverBudget ? "Budget Overrun" : `${utilizationPct}% Allocated`}
        </span>
      </div>

      {/* Prominent Remaining Budget + Summary Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div
          className={`rounded-xl border p-3.5 ${
            isOverBudget
              ? "border-rose-500/40 bg-rose-500/10"
              : "border-emerald-500/35 bg-emerald-500/[0.08]"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Remaining Budget
            </span>
            <Wallet
              className={`h-4 w-4 ${
                isOverBudget ? "text-rose-400" : "text-emerald-400"
              }`}
            />
          </div>
          <p
            className={`mt-1.5 font-mono text-xl font-bold ${
              isOverBudget ? "text-rose-300" : "text-emerald-300"
            }`}
          >
            {formatInr(remainingBudgetInr)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {isOverBudget
              ? "Exceeds target ceiling"
              : `${Math.max(0, 100 - utilizationPct)}% unallocated cushion`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Allocated
            </span>
            <TrendingDown className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-white">
            {formatInr(totalAllocatedInr)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Cap: {formatInr(totalBudget)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Contingency Reserve
            </span>
            <PiggyBank className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-sky-300">
            {formatInr(contingencyReserveInr)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Protected emergency buffer
          </p>
        </div>
      </div>

      {/* Donut Chart + Interactive Category Breakdown */}
      <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Donut Visualization */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <div className="relative h-48 w-48">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90 transform"
              role="img"
              aria-label="Event budget allocation donut chart"
            >
              {/* Background Track */}
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="22"
              />
              {segments.map((seg) => {
                const isSelected = selectedCategoryId === seg.id;
                return (
                  <circle
                    key={seg.id}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isSelected ? "26" : "22"}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={-seg.offset}
                    className="cursor-pointer transition-all duration-300 hover:opacity-90"
                    onMouseEnter={() => setSelectedCategoryId(seg.id)}
                    onMouseLeave={() => setSelectedCategoryId(null)}
                    onClick={() =>
                      setSelectedCategoryId((prev) =>
                        prev === seg.id ? null : seg.id
                      )
                    }
                  />
                );
              })}
            </svg>

            {/* Center Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {activeCategory ? activeCategory.category : "Total Budget"}
              </span>
              <span className="mt-0.5 font-mono text-base font-bold text-white">
                {activeCategory
                  ? formatCompactInr(activeCategory.allocatedInr)
                  : formatCompactInr(totalBudget)}
              </span>
              <span className="mt-0.5 font-mono text-[11px] text-amber-400">
                {activeCategory
                  ? `${activeCategory.percentage}%`
                  : `${formatCompactInr(remainingBudgetInr)} left`}
              </span>
            </div>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Hover or tap a segment to inspect vendor tips
          </p>
        </div>

        {/* Category Bars */}
        <div className="space-y-3 md:col-span-7">
          {budgetBreakdown.map((item, index) => {
            const color = SLICE_COLORS[index % SLICE_COLORS.length];
            const isSelected = selectedCategoryId === item.id;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setSelectedCategoryId(item.id)}
                onMouseLeave={() => setSelectedCategoryId(null)}
                onClick={() =>
                  setSelectedCategoryId((prev) =>
                    prev === item.id ? null : item.id
                  )
                }
                className={`cursor-pointer rounded-xl border p-3 transition-all ${
                  isSelected
                    ? "border-amber-500/45 bg-slate-900"
                    : "border-slate-800/80 bg-slate-900/55 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate text-xs font-semibold text-white">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs">
                    <span className="font-semibold text-slate-100">
                      {formatInr(item.allocatedInr)}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, item.percentage)}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>

                <p className="mt-1.5 text-[11px] text-slate-400">
                  {item.rationale}
                </p>
                {isSelected && (
                  <p className="mt-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                    Tip: {item.vendorTip}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
