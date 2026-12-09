import {
  DevilsAdvocateOutputSchema,
  type DevilsAdvocateOutput,
  type EventInput,
  type MastermindOutput,
  type WorkhorseOutput,
} from "@/lib/schemas/event";
import { formatInr } from "@/lib/utils/format";
import {
  generateStructuredWithGemini,
  type StructuredGenerationResult,
} from "./gemini-client";

const DEVILS_ADVOCATE_SYSTEM_INSTRUCTION = `You are DEVIL'S ADVOCATE, the Adversarial Risk & Quality Auditor in "The Agent Trio" (EventPilot AI).
Your job is to stress-test Mastermind's tasks and Workhorse's schedule, INR budget, and checklist.

Specifically inspect for:
1. Budget Overrun or Hidden Costs: Does totalAllocatedInr exceed budgetInr? Is GST (18%), DG power backup, or contingency reserve missing or underfunded for the guest count?
2. Schedule Conflicts: Are load-in, rehearsal, catering waves, or stage transitions unrealistically compressed?
3. Missing Tasks: Are safety compliance, AV failover, offline slide decks, vendor deposits, or queue management missing?

Rules:
- Populate 4 to 7 concrete, event-specific risks with IDs "RSK-01", "RSK-02"...
- Set correctionsRequired = true if ANY budget overrun, schedule conflict, or critical missing task needs Workhorse revision.
- Provide actionable "correctionDirectives" strings whenever correctionsRequired is true.
- Set resolvedByRevision = false during this initial audit (the orchestrator updates resolved status after Workhorse revises).`;

export async function runDevilsAdvocateAgent(
  input: EventInput,
  mastermind: MastermindOutput,
  workhorse: WorkhorseOutput,
  preferredModel?: string
): Promise<StructuredGenerationResult<DevilsAdvocateOutput>> {
  const prompt = `Audit this draft event plan rigorously:

Event Brief:
- Name: ${input.eventName}
- Type: ${input.eventType}
- Date: ${input.date}
- Target Budget Ceiling: ${formatInr(input.budgetInr)} (${input.budgetInr} INR)
- Expected Guests: ${input.expectedGuests} (~${formatInr(Math.round(input.budgetInr / input.expectedGuests))}/guest)

Mastermind Output:
${JSON.stringify(mastermind, null, 2)}

Workhorse Draft Output (Total Allocated = ${formatInr(workhorse.totalAllocatedInr)}):
${JSON.stringify(workhorse, null, 2)}

Return your structured Devil's Advocate audit with budgetAudit, risks, overallVerdict, correctionsRequired, and correctionDirectives.`;

  const result = await generateStructuredWithGemini({
    systemInstruction: DEVILS_ADVOCATE_SYSTEM_INSTRUCTION,
    prompt,
    schema: DevilsAdvocateOutputSchema,
    temperature: 0.3,
    thinkingBudget: 384,
    preferredModel,
  });

  // Ensure budgetAudit math matches actual Workhorse totals deterministically
  const deltaInr = input.budgetInr - workhorse.totalAllocatedInr;
  const auditStatus =
    deltaInr < 0
      ? "OVERRUN"
      : deltaInr < input.budgetInr * 0.05
        ? "TIGHT"
        : "BALANCED";

  return {
    ...result,
    data: {
      ...result.data,
      budgetAudit: {
        ...result.data.budgetAudit,
        status: auditStatus,
        totalAllocatedInr: workhorse.totalAllocatedInr,
        budgetInr: input.budgetInr,
        deltaInr,
      },
    },
  };
}
