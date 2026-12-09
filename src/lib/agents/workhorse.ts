import {
  WorkhorseOutputSchema,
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

const WORKHORSE_SYSTEM_INSTRUCTION = `You are WORKHORSE, the Execution & Budget Producer in "The Agent Trio" (EventPilot AI).
Given an event brief and Mastermind's task dependency graph, build:
1. A chronological run-of-show "timeline" (6 to 9 slots with IDs "TL-01", "TL-02"... referencing relevant Mastermind taskRefId like "T-03").
2. A realistic "budgetBreakdown" in INR (5 to 7 categories with IDs "B-01", "B-02"..., including a dedicated "Contingency Reserve" category).
   - Keep totalAllocatedInr strictly <= the event's budgetInr (ideally 90% to 96% of budgetInr so a clear remaining buffer exists).
   - Provide realistic Indian market vendorTips.
3. An actionable "checklist" (8 to 12 items with IDs "CHK-01", "CHK-02"...) with completed set to false.

All amounts must be whole INR integers.`;

function normalizeWorkhorseFinancials(
  output: WorkhorseOutput,
  budgetInr: number
): WorkhorseOutput {
  const cleanedBreakdown = output.budgetBreakdown.map((item, idx) => {
    const allocated = Math.max(0, Math.round(item.allocatedInr));
    return {
      ...item,
      id: item.id || `B-0${idx + 1}`,
      allocatedInr: allocated,
      percentage:
        budgetInr > 0
          ? Number(((allocated / budgetInr) * 100).toFixed(1))
          : 0,
    };
  });

  const computedTotal = cleanedBreakdown.reduce(
    (sum, item) => sum + item.allocatedInr,
    0
  );

  const contingencyItem = cleanedBreakdown.find((item) =>
    item.category.toLowerCase().includes("contingency") ||
    item.category.toLowerCase().includes("reserve")
  );
  const contingencyReserveInr = contingencyItem
    ? contingencyItem.allocatedInr
    : Math.max(0, Math.round(output.contingencyReserveInr));

  return {
    ...output,
    budgetBreakdown: cleanedBreakdown,
    totalAllocatedInr: computedTotal,
    contingencyReserveInr,
    checklist: output.checklist.map((item, idx) => ({
      ...item,
      id: item.id || `CHK-${String(idx + 1).padStart(2, "0")}`,
      estimatedCostInr: Math.max(0, Math.round(item.estimatedCostInr)),
      completed: false,
    })),
  };
}

export async function runWorkhorseAgent(
  input: EventInput,
  mastermind: MastermindOutput,
  preferredModel?: string
): Promise<StructuredGenerationResult<WorkhorseOutput>> {
  const prompt = `Build the Workhorse operational blueprint for:
Event: ${input.eventName} (${input.eventType})
Date: ${input.date}
Budget Ceiling: ${formatInr(input.budgetInr)} (${input.budgetInr} INR)
Expected Guests: ${input.expectedGuests}

Mastermind Strategic Summary:
${mastermind.strategicSummary}

Mastermind Tasks:
${JSON.stringify(mastermind.tasks, null, 2)}

Ensure the timeline flows cleanly with zero overlap, the INR budget breakdown sums below ${input.budgetInr} INR with a contingency reserve, and every checklist item starts with completed: false.`;

  const result = await generateStructuredWithGemini({
    systemInstruction: WORKHORSE_SYSTEM_INSTRUCTION,
    prompt,
    schema: WorkhorseOutputSchema,
    temperature: 0.35,
    thinkingBudget: 256,
    preferredModel,
  });

  return {
    ...result,
    data: normalizeWorkhorseFinancials(result.data, input.budgetInr),
  };
}

export async function revisePlanWithWorkhorse(
  input: EventInput,
  mastermind: MastermindOutput,
  draftWorkhorse: WorkhorseOutput,
  critique: DevilsAdvocateOutput,
  preferredModel?: string
): Promise<StructuredGenerationResult<WorkhorseOutput>> {
  const prompt = `REVISION PASS REQUIRED.
Devil's Advocate audited your draft plan for "${input.eventName}" (${formatInr(input.budgetInr)} budget, ${input.expectedGuests} guests) and requested corrections.

Correction Directives to Apply:
${critique.correctionDirectives.map((d, i) => `${i + 1}. ${d}`).join("\n")}

Detected Risks:
${JSON.stringify(critique.risks, null, 2)}

Mastermind Critical Path:
${mastermind.criticalPathInsight}

Current Draft Workhorse Plan:
${JSON.stringify(draftWorkhorse, null, 2)}

Return the UPDATED WorkhorseOutput resolving all budget overruns, schedule conflicts, and missing checklist tasks. Keep totalAllocatedInr strictly <= ${input.budgetInr} INR (target 90%-95% allocated, leaving remaining headroom + explicit Contingency Reserve).`;

  const result = await generateStructuredWithGemini({
    systemInstruction: WORKHORSE_SYSTEM_INSTRUCTION,
    prompt,
    schema: WorkhorseOutputSchema,
    temperature: 0.25,
    thinkingBudget: 256,
    preferredModel,
  });

  return {
    ...result,
    data: normalizeWorkhorseFinancials(result.data, input.budgetInr),
  };
}
