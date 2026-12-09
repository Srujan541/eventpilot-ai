"use client";

import {
  AlertOctagon,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { EventPlanResult, RiskItem } from "@/lib/schemas/event";
import { formatInr } from "@/lib/utils/format";

interface RiskReportSectionProps {
  plan: EventPlanResult;
}

export function RiskReportSection({ plan }: RiskReportSectionProps) {
  const { devilsAdvocate, revisionApplied } = plan;
  const { budgetAudit, risks } = devilsAdvocate;

  function severityStyle(severity: RiskItem["severity"]) {
    switch (severity) {
      case "Critical":
        return "border-rose-500/40 bg-rose-500/15 text-rose-300";
      case "High":
        return "border-amber-500/40 bg-amber-500/15 text-amber-300";
      case "Medium":
        return "border-sky-500/40 bg-sky-500/15 text-sky-300";
      default:
        return "border-slate-700 bg-slate-800 text-slate-300";
    }
  }

  return (
    <div className="ep-card rounded-2xl p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <ShieldAlert className="h-4.5 w-4.5 text-rose-400" />
            <span>Devil&apos;s Advocate Risk Report</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Adversarial audit for budget overruns, schedule conflicts, and
            missing operational tasks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              devilsAdvocate.overallVerdict === "APPROVED"
                ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                : devilsAdvocate.overallVerdict === "REVISIONS_REQUIRED"
                  ? "border-amber-500/35 bg-amber-500/15 text-amber-300"
                  : "border-rose-500/35 bg-rose-500/15 text-rose-300"
            }`}
          >
            {devilsAdvocate.overallVerdict === "APPROVED" ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <AlertOctagon className="h-3.5 w-3.5" />
            )}
            <span>
              {devilsAdvocate.overallVerdict.replace("_", " ")} (
              {Math.round(devilsAdvocate.confidenceScore)}% Confidence)
            </span>
          </span>
        </div>
      </div>

      {/* Audit Verdict & Budget Comparison */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#0B1120]/80 p-4 lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
            Executive Critique
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
            {devilsAdvocate.executiveCritique}
          </p>

          {revisionApplied.triggered &&
            revisionApplied.changesApplied.length > 0 && (
              <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/[0.08] p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Corrections Applied by Workhorse</span>
                </p>
                <ul className="mt-2 space-y-1">
                  {revisionApplied.changesApplied.map((change) => (
                    <li
                      key={change}
                      className="flex items-start gap-2 text-[11px] text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1120]/80 p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Budget Integrity Audit
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                budgetAudit.status === "BALANCED"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : budgetAudit.status === "TIGHT"
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {budgetAudit.status}
            </span>
          </div>

          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-slate-400">Event Budget Ceiling</dt>
              <dd className="font-mono font-semibold text-white">
                {formatInr(budgetAudit.budgetInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-400">Final Allocated Spend</dt>
              <dd className="font-mono font-semibold text-amber-300">
                {formatInr(budgetAudit.totalAllocatedInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 pt-2">
              <dt className="text-slate-300">Net Budget Headroom</dt>
              <dd
                className={`font-mono font-bold ${
                  budgetAudit.deltaInr >= 0
                    ? "text-emerald-300"
                    : "text-rose-300"
                }`}
              >
                {formatInr(budgetAudit.deltaInr)}
              </dd>
            </div>
          </dl>

          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            {budgetAudit.auditNote}
          </p>
        </div>
      </div>

      {/* Individual Risk Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {risks.map((risk) => (
          <div
            key={risk.id}
            className="rounded-xl border border-slate-800/90 bg-slate-900/65 p-4 transition-colors hover:border-slate-700"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {risk.category}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityStyle(
                    risk.severity
                  )}`}
                >
                  {risk.severity}
                </span>
                {risk.resolvedByRevision && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Mitigated
                  </span>
                )}
              </div>
            </div>

            <h4 className="mt-2.5 text-sm font-semibold text-white">
              {risk.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {risk.description}
            </p>

            <div className="mt-3 rounded-lg border border-slate-800 bg-[#0B1120]/70 p-2.5 text-[11px]">
              <p className="text-slate-400">
                <span className="font-semibold text-slate-200">Impacted:</span>{" "}
                {risk.impactedItem}
              </p>
              <p className="mt-1 text-amber-200/90">
                <span className="font-semibold text-amber-300">Fix:</span>{" "}
                {risk.recommendedCorrection}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
