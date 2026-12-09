"use client";

import { useState, type FormEvent, type RefObject } from "react";
import {
  Calendar,
  IndianRupee,
  Loader2,
  Rocket,
  Sparkles,
  Tag,
  Users,
  Wand2,
} from "lucide-react";
import { EVENT_PRESETS } from "@/lib/data/demo-plans";
import {
  EVENT_TYPES,
  EventInputSchema,
  type EventInput,
} from "@/lib/schemas/event";
import { formatCompactInr, formatInr } from "@/lib/utils/format";

interface EventCreationFormProps {
  onSubmitPlan: (input: EventInput) => Promise<void>;
  isGenerating: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
}

type FieldErrors = Partial<Record<keyof EventInput, string>>;

export function EventCreationForm({
  onSubmitPlan,
  isGenerating,
  inputRef,
}: EventCreationFormProps) {
  const [eventName, setEventName] = useState("Apex AI Builders Summit");
  const [eventType, setEventType] = useState<string>("Hackathon");
  const [date, setDate] = useState("2027-02-20");
  const [budgetInr, setBudgetInr] = useState("650000");
  const [expectedGuests, setExpectedGuests] = useState("300");
  const [errors, setErrors] = useState<FieldErrors>({});

  const numericBudget = Number(budgetInr) || 0;
  const numericGuests = Number(expectedGuests) || 0;
  const perGuestEstimate =
    numericBudget > 0 && numericGuests > 0
      ? Math.round(numericBudget / numericGuests)
      : 0;

  function applyPreset(presetInput: EventInput) {
    setEventName(presetInput.eventName);
    setEventType(presetInput.eventType);
    setDate(presetInput.date);
    setBudgetInr(String(presetInput.budgetInr));
    setExpectedGuests(String(presetInput.expectedGuests));
    setErrors({});
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isGenerating) return;

    const parsed = EventInputSchema.safeParse({
      eventName,
      eventType,
      date,
      budgetInr: Number(budgetInr),
      expectedGuests: Number(expectedGuests),
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof EventInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmitPlan(parsed.data);
  }

  return (
    <section
      aria-labelledby="create-event-heading"
      className="ep-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <Wand2 className="h-3.5 w-3.5" />
            Mission Briefing
          </div>
          <h2
            id="create-event-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-white"
          >
            Launch New Event Blueprint
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Feed constraints once — Mastermind plans, Workhorse schedules, and
            Devil&apos;s Advocate stress-tests everything.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Quick Fill:
          </span>
          {EVENT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isGenerating}
              onClick={() => applyPreset(preset.input)}
              className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-left text-xs transition-all hover:border-amber-500/50 hover:bg-amber-500/10 disabled:opacity-50"
            >
              <span className="font-medium text-slate-200">{preset.label}</span>
              <span className="ml-1.5 font-mono text-[10px] text-amber-400">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {/* Event Name */}
          <div className="lg:col-span-4">
            <label
              htmlFor="eventName"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Event Name
            </label>
            <input
              ref={inputRef}
              id="eventName"
              name="eventName"
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Horizon AI Hackathon 2027"
              disabled={isGenerating}
              className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
            />
            {errors.eventName && (
              <p className="mt-1 text-xs text-rose-400">{errors.eventName}</p>
            )}
          </div>

          {/* Event Type */}
          <div className="lg:col-span-2">
            <label
              htmlFor="eventType"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Tag className="h-3.5 w-3.5 text-amber-400" />
              Event Type
            </label>
            <select
              id="eventType"
              name="eventType"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              disabled={isGenerating}
              className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120]/90 px-3 py-2.5 text-sm text-white transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
            >
              {EVENT_TYPES.map((typeOption) => (
                <option
                  key={typeOption}
                  value={typeOption}
                  className="bg-slate-900 text-slate-100"
                >
                  {typeOption}
                </option>
              ))}
            </select>
            {errors.eventType && (
              <p className="mt-1 text-xs text-rose-400">{errors.eventType}</p>
            )}
          </div>

          {/* Date */}
          <div className="lg:col-span-2">
            <label
              htmlFor="eventDate"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Date
            </label>
            <input
              id="eventDate"
              name="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={isGenerating}
              className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120]/90 px-3 py-2.5 font-mono text-sm text-white transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
            />
            {errors.date && (
              <p className="mt-1 text-xs text-rose-400">{errors.date}</p>
            )}
          </div>

          {/* Budget in INR */}
          <div className="lg:col-span-2">
            <label
              htmlFor="budgetInr"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <IndianRupee className="h-3.5 w-3.5 text-amber-400" />
              Budget (INR)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-amber-400">
                ₹
              </span>
              <input
                id="budgetInr"
                name="budgetInr"
                type="number"
                min={10000}
                step={5000}
                value={budgetInr}
                onChange={(e) => setBudgetInr(e.target.value)}
                disabled={isGenerating}
                className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120]/90 py-2.5 pl-7 pr-3 font-mono text-sm text-white placeholder-slate-500 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
              />
            </div>
            {errors.budgetInr ? (
              <p className="mt-1 text-xs text-rose-400">{errors.budgetInr}</p>
            ) : (
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                {formatCompactInr(numericBudget)}
              </p>
            )}
          </div>

          {/* Expected Guests */}
          <div className="lg:col-span-2">
            <label
              htmlFor="expectedGuests"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Users className="h-3.5 w-3.5 text-amber-400" />
              Expected Guests
            </label>
            <input
              id="expectedGuests"
              name="expectedGuests"
              type="number"
              min={10}
              step={10}
              value={expectedGuests}
              onChange={(e) => setExpectedGuests(e.target.value)}
              disabled={isGenerating}
              className="w-full rounded-xl border border-slate-700/80 bg-[#0B1120]/90 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
            />
            {errors.expectedGuests ? (
              <p className="mt-1 text-xs text-rose-400">
                {errors.expectedGuests}
              </p>
            ) : (
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                {perGuestEstimate > 0
                  ? `~${formatInr(perGuestEstimate)} / guest`
                  : "Set guest count"}
              </p>
            )}
          </div>
        </div>

        {/* Action Strip */}
        <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
            <span>
              Pipeline:{" "}
              <strong className="font-medium text-slate-200">
                Mastermind → Workhorse → Devil&apos;s Advocate
              </strong>{" "}
              (with automated revision pass)
            </span>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/25 transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Orchestrating Agent Trio...</span>
              </>
            ) : (
              <>
                <Rocket className="h-4 w-4" />
                <span>Generate AI Event Plan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
