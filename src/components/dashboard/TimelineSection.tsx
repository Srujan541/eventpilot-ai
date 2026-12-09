"use client";

import { Clock, MapPin, UserCheck } from "lucide-react";
import type { EventPlanResult } from "@/lib/schemas/event";
import { formatEventDate } from "@/lib/utils/format";

interface TimelineSectionProps {
  plan: EventPlanResult;
}

export function TimelineSection({ plan }: TimelineSectionProps) {
  const { timeline } = plan.workhorse;

  return (
    <div className="ep-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <Clock className="h-4.5 w-4.5 text-amber-400" />
            <span>Event Timeline</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Run-of-show schedule for {formatEventDate(plan.input.date)} •{" "}
            {timeline.length} operational blocks
          </p>
        </div>
        <span className="rounded-full border border-slate-700/80 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          Workhorse Schedule
        </span>
      </div>

      <div className="mt-5 space-y-0">
        {timeline.map((slot, index) => {
          const isLast = index === timeline.length - 1;
          return (
            <div key={slot.id} className="relative flex gap-4 pb-5 last:pb-0">
              {/* Vertical rail */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-[15px] top-7 w-px bg-gradient-to-b from-amber-500/50 via-slate-700 to-slate-800"
                />
              )}

              {/* Timeline Node */}
              <div className="relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-500/40 bg-[#0B1120] text-[11px] font-bold text-amber-400 shadow-sm shadow-amber-500/15">
                {index + 1}
              </div>

              {/* Slot Card */}
              <div className="min-w-0 flex-1 rounded-xl border border-slate-800/90 bg-slate-900/65 p-3.5 transition-colors hover:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-300">
                      {slot.timeSlot}
                    </span>
                    <span className="rounded-md border border-slate-700/80 bg-slate-950/60 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                      {slot.durationLabel}
                    </span>
                    {slot.taskRefId && (
                      <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {slot.taskRefId}
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="h-3 w-3 text-slate-500" />
                    {slot.stageOrArea}
                  </span>
                </div>

                <h4 className="mt-2 text-sm font-semibold text-white">
                  {slot.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {slot.notes}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Lead: {slot.ownerRole}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
