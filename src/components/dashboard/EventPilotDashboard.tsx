"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, RotateCcw, Sparkles } from "lucide-react";
import { generateDeterministicEventPlan } from "@/lib/data/demo-plans";
import {
  EventPlanResultSchema,
  StreamProgressEventSchema,
  type EventInput,
  type EventPlanResult,
} from "@/lib/schemas/event";
import {
  resetStoredPlans,
  updateStoredPlans,
  useStoredPlans,
} from "@/lib/storage/plans-store";
import type { LiveAgentStateMap } from "./AgentExecutionPanel";
import { EventCreationForm } from "./EventCreationForm";
import { KpiSummaryCards } from "./KpiSummaryCards";
import { ResultsDashboard } from "./ResultsDashboard";
import { TopNavBar } from "./TopNavBar";

function createIdleAgentStates(): LiveAgentStateMap {
  return {
    MASTERMIND: {
      status: "idle",
      message: "Waiting for mission brief...",
    },
    WORKHORSE: {
      status: "idle",
      message: "Waiting for Mastermind dependency graph...",
    },
    DEVILS_ADVOCATE: {
      status: "idle",
      message: "Waiting for Workhorse schedule and budget...",
    },
    REVISION_SYNC: {
      status: "idle",
      message: "Standby for revision loop...",
    },
  };
}

export function EventPilotDashboard() {
  const plans = useStoredPlans();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeAgentLabel, setActiveAgentLabel] = useState<string>("");
  const [liveAgentStates, setLiveAgentStates] = useState<LiveAgentStateMap>(
    createIdleAgentStates
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const eventNameInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Check Gemini backend availability
  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (active) {
          setGeminiConfigured(Boolean(data.geminiConfigured));
        }
      })
      .catch(() => {
        if (active) setGeminiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activePlan =
    (selectedPlanId && plans.find((plan) => plan.id === selectedPlanId)) ||
    plans[0];

  function handleFocusCreateForm() {
    eventNameInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setTimeout(() => {
      eventNameInputRef.current?.focus();
    }, 250);
  }

  function handleToggleChecklistItem(planId: string, itemId: string) {
    updateStoredPlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== planId) return plan;
        return {
          ...plan,
          workhorse: {
            ...plan.workhorse,
            checklist: plan.workhorse.checklist.map((item) =>
              item.id === itemId
                ? { ...item, completed: !item.completed }
                : item
            ),
          },
        };
      })
    );
  }

  function handleAddChecklistItem(planId: string, title: string) {
    updateStoredPlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== planId) return plan;
        const newItem = {
          id: `CHK-USR-${Date.now().toString(36)}`,
          title,
          category: "Custom Ops",
          dueWindow: "Before Event",
          priority: "Medium" as const,
          ownerRole: "Organizer",
          estimatedCostInr: 0,
          completed: false,
        };
        return {
          ...plan,
          workhorse: {
            ...plan.workhorse,
            checklist: [newItem, ...plan.workhorse.checklist],
          },
          metrics: {
            ...plan.metrics,
            taskCount: plan.workhorse.checklist.length + 1,
          },
        };
      })
    );
  }

  function handleDeletePlan(planId: string) {
    const nextPlans = updateStoredPlans((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((p) => p.id !== planId);
    });
    if (selectedPlanId === planId && nextPlans[0]) {
      setSelectedPlanId(nextPlans[0].id);
    }
  }

  function handleResetWorkspace() {
    const defaults = resetStoredPlans();
    setSelectedPlanId(defaults[0]?.id ?? null);
    setErrorBanner(null);
    setStatusMessage("Restored initial sample event portfolio.");
  }

  async function handleSubmitPlan(input: EventInput) {
    setIsGenerating(true);
    setErrorBanner(null);
    setStatusMessage(null);
    setActiveAgentLabel("Mastermind decomposing tasks...");
    setLiveAgentStates({
      MASTERMIND: {
        status: "running",
        message: "Decomposing event into prioritized tasks & dependencies...",
      },
      WORKHORSE: {
        status: "idle",
        message: "Queued to synthesize timeline, INR budget & checklist...",
      },
      DEVILS_ADVOCATE: {
        status: "idle",
        message: "Queued to audit risks, overruns & conflicts...",
      },
      REVISION_SYNC: {
        status: "idle",
        message: "Standby for revision corrections...",
      },
    });

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);

    try {
      const response = await fetch("/api/plan/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Stream endpoint returned ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completedPlan: EventPlanResult | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;

          const parsedJson = JSON.parse(line);
          const eventParsed = StreamProgressEventSchema.safeParse(parsedJson);
          if (!eventParsed.success) continue;

          const event = eventParsed.data;
          if (event.type === "agent_status") {
            setActiveAgentLabel(event.message);
            setLiveAgentStates((prev) => ({
              ...prev,
              [event.agent]: {
                status: event.status,
                message: event.message,
                durationMs: event.durationMs,
              },
            }));
          } else if (event.type === "plan_complete") {
            completedPlan = event.plan;
          } else if (event.type === "error") {
            throw new Error(event.error);
          }
        }
      }

      if (!completedPlan) {
        throw new Error("Stream closed before returning a completed event plan.");
      }

      const finalizedPlan = completedPlan;
      updateStoredPlans((prev) => [finalizedPlan, ...prev]);
      setSelectedPlanId(finalizedPlan.id);
      setStatusMessage(
        finalizedPlan.mode === "gemini"
          ? `Three-agent Gemini blueprint ready for "${finalizedPlan.input.eventName}".`
          : `Demo engine generated blueprint for "${finalizedPlan.input.eventName}".`
      );
    } catch {
      // Fallback to non-streaming /api/plan before falling back client-side
      try {
        const fallbackRes = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (!fallbackRes.ok) {
          throw new Error(`API returned ${fallbackRes.status}`);
        }
        const json = await fallbackRes.json();
        const plan = EventPlanResultSchema.parse(json.plan);
        updateStoredPlans((prev) => [plan, ...prev]);
        setSelectedPlanId(plan.id);
        setStatusMessage(
          `Event blueprint generated for "${plan.input.eventName}".`
        );
      } catch (innerError) {
        const deterministic = generateDeterministicEventPlan(input, {
          fallbackReason:
            "Server route unavailable; generated locally via EventPilot demo fallback.",
        });
        updateStoredPlans((prev) => [deterministic, ...prev]);
        setSelectedPlanId(deterministic.id);
        setErrorBanner(
          innerError instanceof Error
            ? `Switched to offline demo fallback (${innerError.message}).`
            : "Switched to offline demo fallback."
        );
      }
    } finally {
      setIsGenerating(false);
      setActiveAgentLabel("");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopNavBar
        plans={plans}
        activePlanId={activePlan.id}
        onSelectPlan={setSelectedPlanId}
        onDeletePlan={handleDeletePlan}
        onFocusCreateForm={handleFocusCreateForm}
        geminiConfigured={geminiConfigured}
        isGenerating={isGenerating}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Notifications */}
        {statusMessage && (
          <div className="ep-animate-in flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              {statusMessage}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-amber-300/80 hover:text-amber-200"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="ep-animate-in flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-400" />
              {errorBanner}
            </span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-rose-300/80 hover:text-rose-200"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Dashboard KPIs */}
        <KpiSummaryCards
          plans={plans}
          isGenerating={isGenerating}
          activeAgentLabel={activeAgentLabel}
        />

        {/* 2. Event Creation Form */}
        <EventCreationForm
          onSubmitPlan={handleSubmitPlan}
          isGenerating={isGenerating}
          inputRef={eventNameInputRef}
        />

        {/* 3 & 4. Agent Execution Status + Results Dashboard */}
        <div ref={resultsRef}>
          <ResultsDashboard
            plan={activePlan}
            isGenerating={isGenerating}
            liveAgentStates={liveAgentStates}
            onToggleChecklistItem={handleToggleChecklistItem}
            onAddChecklistItem={handleAddChecklistItem}
          />
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-800/70 bg-[#0B1120]/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <p>
            EventPilot AI —{" "}
            <span className="text-slate-300">
              The Agent Trio (Mastermind • Workhorse • Devil&apos;s Advocate)
            </span>
          </p>
          <button
            type="button"
            onClick={handleResetWorkspace}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1 text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200 disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Sample Portfolio</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
