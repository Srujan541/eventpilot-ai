import { generateDeterministicEventPlan } from "@/lib/data/demo-plans";
import {
  EventPlanResultSchema,
  type AgentTraceStep,
  type EventInput,
  type EventPlanResult,
  type StreamProgressEvent,
} from "@/lib/schemas/event";
import { createPlanId, formatInr } from "@/lib/utils/format";
import { runDevilsAdvocateAgent } from "./devils-advocate";
import { isGeminiConfigured } from "./gemini-client";
import { runMastermindAgent } from "./mastermind";
import { revisePlanWithWorkhorse, runWorkhorseAgent } from "./workhorse";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runDemoWithOptionalProgress(
  input: EventInput,
  fallbackReason: string,
  onProgress?: (event: StreamProgressEvent) => void
): Promise<EventPlanResult> {
  const plan = generateDeterministicEventPlan(input, {
    id: createPlanId("evt"),
    createdAt: new Date().toISOString(),
    fallbackReason,
  });

  if (onProgress) {
    onProgress({
      type: "agent_status",
      agent: "MASTERMIND",
      status: "running",
      message: "Mastermind decomposing event tasks & dependencies...",
    });
    await sleep(260);
    onProgress({
      type: "agent_status",
      agent: "MASTERMIND",
      status: "completed",
      message: plan.agentTrace[0].summary,
      durationMs: plan.agentTrace[0].durationMs,
    });

    onProgress({
      type: "agent_status",
      agent: "WORKHORSE",
      status: "running",
      message: "Workhorse synthesizing schedule, INR budget & checklist...",
    });
    await sleep(300);
    onProgress({
      type: "agent_status",
      agent: "WORKHORSE",
      status: "completed",
      message: plan.agentTrace[1].summary,
      durationMs: plan.agentTrace[1].durationMs,
    });

    onProgress({
      type: "agent_status",
      agent: "DEVILS_ADVOCATE",
      status: "running",
      message:
        "Devil's Advocate auditing for budget overruns & schedule conflicts...",
    });
    await sleep(280);
    onProgress({
      type: "agent_status",
      agent: "DEVILS_ADVOCATE",
      status: "warning",
      message: plan.agentTrace[2].summary,
      durationMs: plan.agentTrace[2].durationMs,
    });

    onProgress({
      type: "agent_status",
      agent: "REVISION_SYNC",
      status: "running",
      message: "Workhorse applying Devil's Advocate correction directives...",
    });
    await sleep(240);
    onProgress({
      type: "agent_status",
      agent: "REVISION_SYNC",
      status: "revised",
      message: plan.revisionApplied.summary,
      durationMs: plan.agentTrace[3].durationMs,
    });
  }

  onProgress?.({ type: "plan_complete", plan });
  return plan;
}

export async function orchestrateEventPlan(
  input: EventInput,
  onProgress?: (event: StreamProgressEvent) => void
): Promise<EventPlanResult> {
  if (!isGeminiConfigured()) {
    return runDemoWithOptionalProgress(
      input,
      "GEMINI_API_KEY is not set on server — running EventPilot Demo Fallback Engine.",
      onProgress
    );
  }

  try {
    // 1. MASTERMIND
    onProgress?.({
      type: "agent_status",
      agent: "MASTERMIND",
      status: "running",
      message: "Mastermind analyzing event scope, priorities & dependencies...",
    });
    const mastermindRes = await runMastermindAgent(input);
    const mastermind = mastermindRes.data;
    onProgress?.({
      type: "agent_status",
      agent: "MASTERMIND",
      status: "completed",
      message: mastermind.strategicSummary,
      durationMs: mastermindRes.durationMs,
    });

    // 2. WORKHORSE
    onProgress?.({
      type: "agent_status",
      agent: "WORKHORSE",
      status: "running",
      message:
        "Workhorse drafting timeline, INR budget split & operational checklist...",
    });
    const workhorseRes = await runWorkhorseAgent(
      input,
      mastermind,
      mastermindRes.modelUsed
    );
    let finalWorkhorse = workhorseRes.data;
    onProgress?.({
      type: "agent_status",
      agent: "WORKHORSE",
      status: "completed",
      message: finalWorkhorse.executionSummary,
      durationMs: workhorseRes.durationMs,
    });

    // 3. DEVIL'S ADVOCATE
    onProgress?.({
      type: "agent_status",
      agent: "DEVILS_ADVOCATE",
      status: "running",
      message:
        "Devil's Advocate checking for budget overruns, conflicts & missing tasks...",
    });
    const auditRes = await runDevilsAdvocateAgent(
      input,
      mastermind,
      finalWorkhorse,
      workhorseRes.modelUsed
    );
    let devilsAdvocate = auditRes.data;

    const needsRevision =
      devilsAdvocate.correctionsRequired ||
      finalWorkhorse.totalAllocatedInr > input.budgetInr;

    onProgress?.({
      type: "agent_status",
      agent: "DEVILS_ADVOCATE",
      status: needsRevision ? "warning" : "completed",
      message: devilsAdvocate.executiveCritique,
      durationMs: auditRes.durationMs,
    });

    const agentTrace: AgentTraceStep[] = [
      {
        agent: "MASTERMIND",
        stepNumber: 1,
        title: "Strategic Decomposition & Dependency Mapping",
        status: "completed",
        durationMs: mastermindRes.durationMs,
        summary: mastermind.strategicSummary,
        highlights: [
          `${mastermind.tasks.length} prioritized tasks generated`,
          mastermind.criticalPathInsight,
        ],
      },
      {
        agent: "WORKHORSE",
        stepNumber: 2,
        title: "Schedule, INR Budget & Checklist Synthesis",
        status: "completed",
        durationMs: workhorseRes.durationMs,
        summary: finalWorkhorse.executionSummary,
        highlights: [
          `${finalWorkhorse.timeline.length} schedule blocks built`,
          `${formatInr(finalWorkhorse.totalAllocatedInr)} initial INR allocation`,
        ],
      },
      {
        agent: "DEVILS_ADVOCATE",
        stepNumber: 3,
        title: "Adversarial Risk, Budget & Conflict Audit",
        status: needsRevision ? "warning" : "completed",
        durationMs: auditRes.durationMs,
        summary: devilsAdvocate.executiveCritique,
        highlights: [
          `${devilsAdvocate.risks.length} risks evaluated`,
          needsRevision
            ? `${devilsAdvocate.correctionDirectives.length} correction directives issued`
            : "Zero blocking revisions needed",
        ],
      },
    ];

    let revisionApplied = {
      triggered: false,
      summary: "Plan passed Devil's Advocate audit without required changes.",
      changesApplied: [] as string[],
    };

    // 4. CONDITIONAL REVISION PASS
    if (needsRevision) {
      const directives =
        devilsAdvocate.correctionDirectives.length > 0
          ? devilsAdvocate.correctionDirectives
          : [
              `Rebalance INR categories so total spend stays strictly under ${formatInr(input.budgetInr)}.`,
              "Protect contingency reserve and address critical checklist/schedule gaps.",
            ];

      onProgress?.({
        type: "agent_status",
        agent: "REVISION_SYNC",
        status: "running",
        message: `Workhorse applying ${directives.length} correction directives from Devil's Advocate...`,
      });

      const revisedRes = await revisePlanWithWorkhorse(
        input,
        mastermind,
        finalWorkhorse,
        {
          ...devilsAdvocate,
          correctionDirectives: directives,
        },
        auditRes.modelUsed
      );

      finalWorkhorse = revisedRes.data;
      const postDelta = input.budgetInr - finalWorkhorse.totalAllocatedInr;
      const postStatus =
        postDelta < 0
          ? "OVERRUN"
          : postDelta < input.budgetInr * 0.05
            ? "TIGHT"
            : "BALANCED";

      devilsAdvocate = {
        ...devilsAdvocate,
        overallVerdict: postDelta >= 0 ? "APPROVED" : "REVISIONS_REQUIRED",
        budgetAudit: {
          ...devilsAdvocate.budgetAudit,
          status: postStatus,
          totalAllocatedInr: finalWorkhorse.totalAllocatedInr,
          budgetInr: input.budgetInr,
          deltaInr: postDelta,
          auditNote: `Post-revision spend totals ${formatInr(finalWorkhorse.totalAllocatedInr)} against ${formatInr(input.budgetInr)} cap, leaving ${formatInr(postDelta)} remaining buffer.`,
        },
        risks: devilsAdvocate.risks.map((risk) => ({
          ...risk,
          resolvedByRevision:
            risk.category === "Budget Overrun" ||
            risk.category === "Missing Task" ||
            risk.category === "Schedule Conflict"
              ? true
              : risk.resolvedByRevision,
        })),
      };

      revisionApplied = {
        triggered: true,
        summary: `Workhorse completed a revision pass addressing ${directives.length} Devil's Advocate directives and locked ${formatInr(finalWorkhorse.totalAllocatedInr)} total allocation.`,
        changesApplied: directives,
      };

      agentTrace.push({
        agent: "REVISION_SYNC",
        stepNumber: 4,
        title: "Workhorse Revision & Plan Lock",
        status: "revised",
        durationMs: revisedRes.durationMs,
        summary: revisionApplied.summary,
        highlights: directives,
      });

      onProgress?.({
        type: "agent_status",
        agent: "REVISION_SYNC",
        status: "revised",
        message: revisionApplied.summary,
        durationMs: revisedRes.durationMs,
      });
    }

    const remainingBudgetInr =
      input.budgetInr - finalWorkhorse.totalAllocatedInr;

    const result: EventPlanResult = EventPlanResultSchema.parse({
      id: createPlanId("evt"),
      createdAt: new Date().toISOString(),
      mode: "gemini",
      modelUsed: mastermindRes.modelUsed,
      input,
      agentTrace,
      mastermind,
      workhorse: finalWorkhorse,
      devilsAdvocate,
      revisionApplied,
      metrics: {
        totalAllocatedInr: finalWorkhorse.totalAllocatedInr,
        remainingBudgetInr,
        contingencyInr: finalWorkhorse.contingencyReserveInr,
        utilizationPercent: Number(
          ((finalWorkhorse.totalAllocatedInr / input.budgetInr) * 100).toFixed(
            1
          )
        ),
        taskCount: finalWorkhorse.checklist.length,
        criticalRisksCount: devilsAdvocate.risks.filter(
          (r) => r.severity === "Critical" || r.severity === "High"
        ).length,
      },
    });

    onProgress?.({ type: "plan_complete", plan: result });
    return result;
  } catch (error) {
    const reason =
      error instanceof Error
        ? `Gemini API unavailable (${error.message}); seamlessly switched to EventPilot Demo Fallback.`
        : "Gemini API unavailable; seamlessly switched to EventPilot Demo Fallback.";
    console.warn("[EventPilot Orchestrator Fallback]:", error);
    return runDemoWithOptionalProgress(input, reason, onProgress);
  }
}
