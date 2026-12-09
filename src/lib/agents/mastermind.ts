import {
  MastermindOutputSchema,
  type EventInput,
  type MastermindOutput,
} from "@/lib/schemas/event";
import { formatInr } from "@/lib/utils/format";
import {
  generateStructuredWithGemini,
  type StructuredGenerationResult,
} from "./gemini-client";

const MASTERMIND_SYSTEM_INSTRUCTION = `You are MASTERMIND, the Strategic Event Architect in "The Agent Trio" (EventPilot AI).
Your job is to decompose an event brief into concrete workstreams, strict priorities, realistic owner roles, and an acyclic dependency graph.

Rules:
1. Create 7 to 10 tasks spanning Pre-Event, Setup, Live Operations, and Teardown.
2. Use sequential IDs: "T-01", "T-02", ..., "T-10".
3. Every entry in "dependencies" must reference earlier task IDs (e.g. ["T-01"]) or [] for root tasks. Never create cycles.
4. Tailor tasks specifically to the event type, guest scale, date, and Indian Rupee (INR) budget constraints.
5. Keep rationales sharp, operational, and concise (1 sentence).`;

export async function runMastermindAgent(
  input: EventInput,
  preferredModel?: string
): Promise<StructuredGenerationResult<MastermindOutput>> {
  const perGuest = Math.round(input.budgetInr / input.expectedGuests);

  const prompt = `Analyze this event and produce the Mastermind strategic task & dependency breakdown:

Event Name: ${input.eventName}
Event Type: ${input.eventType}
Target Date: ${input.date}
Total Budget: ${formatInr(input.budgetInr)} (${input.budgetInr} INR, ~${formatInr(perGuest)} per guest)
Expected Guests: ${input.expectedGuests}

Deliver a tight strategicSummary, one clear criticalPathInsight, and 7-10 prioritized tasks with explicit dependencies.`;

  return generateStructuredWithGemini({
    systemInstruction: MASTERMIND_SYSTEM_INSTRUCTION,
    prompt,
    schema: MastermindOutputSchema,
    temperature: 0.3,
    thinkingBudget: 256,
    preferredModel,
  });
}
