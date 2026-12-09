"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Circle,
  ListChecks,
  Plus,
  Search,
} from "lucide-react";
import type { ChecklistItem, EventPlanResult } from "@/lib/schemas/event";
import { formatInr } from "@/lib/utils/format";

interface ChecklistSectionProps {
  plan: EventPlanResult;
  onToggleItem: (planId: string, itemId: string) => void;
  onAddItem: (planId: string, title: string) => void;
}

type StatusFilter = "all" | "pending" | "completed";

export function ChecklistSection({
  plan,
  onToggleItem,
  onAddItem,
}: ChecklistSectionProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const items = plan.workhorse.checklist;
  const completedCount = items.filter((item) => item.completed).length;
  const completionPct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const filteredItems = items.filter((item) => {
    if (filter === "pending" && item.completed) return false;
    if (filter === "completed" && !item.completed) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.ownerRole.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function handleAddSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = newTaskTitle.trim();
    if (cleaned.length < 2) return;
    onAddItem(plan.id, cleaned);
    setNewTaskTitle("");
  }

  function priorityBadge(priority: ChecklistItem["priority"]) {
    switch (priority) {
      case "Critical":
        return "bg-rose-500/15 text-rose-300 border-rose-500/30";
      case "High":
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
      case "Medium":
        return "bg-sky-500/15 text-sky-300 border-sky-500/30";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  }

  return (
    <div className="ep-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <ListChecks className="h-4.5 w-4.5 text-amber-400" />
            <span>Interactive Checklist</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Check off tasks to update portfolio readiness in real time
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-amber-300">
            {completedCount}/{items.length} Done
          </span>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] text-slate-200">
            {completionPct}%
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500"
          style={{ width: `${completionPct}%` }}
        />
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex rounded-xl border border-slate-800 bg-[#0B1120]/80 p-1">
          {(["all", "pending", "completed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative min-w-[180px] flex-1 sm:max-w-[230px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tasks or owners..."
            aria-label="Filter checklist tasks"
            className="w-full rounded-xl border border-slate-800 bg-[#0B1120]/80 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Quick Add Custom Task */}
      <form onSubmit={handleAddSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add custom operational task..."
          aria-label="Add custom operational task"
          className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-[#0B1120]/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={newTaskTitle.trim().length < 2}
          className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </form>

      {/* Checklist Items */}
      <div className="mt-4 max-h-[470px] space-y-2.5 overflow-y-auto pr-1">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-400">
            No tasks match the current filter.
          </div>
        ) : (
          filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleItem(plan.id, item.id)}
              className={`group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                item.completed
                  ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                  : "border-slate-800/90 bg-slate-900/65 hover:border-amber-500/40"
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {item.completed ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                ) : (
                  <Circle className="h-4.5 w-4.5 text-slate-500 transition-colors group-hover:text-amber-400" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-medium leading-snug ${
                      item.completed
                        ? "text-slate-400 line-through"
                        : "text-slate-100"
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${priorityBadge(
                      item.priority
                    )}`}
                  >
                    {item.priority}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {item.category}
                  </span>
                  <span className="font-mono text-amber-300/90">
                    {item.dueWindow}
                  </span>
                  <span>• {item.ownerRole}</span>
                  {item.estimatedCostInr > 0 && (
                    <span className="font-mono text-slate-300">
                      • {formatInr(item.estimatedCostInr)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
