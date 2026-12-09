import { z } from "zod";

export const EVENT_TYPES = [
  "Hackathon",
  "Tech Conference",
  "Product Launch",
  "Corporate Gala",
  "Startup Demo Day",
  "Workshop & Summit",
  "Music & Cultural Fest",
  "Wedding & Reception",
] as const;

export const EventTypeSchema = z.enum(EVENT_TYPES);
export type EventType = z.infer<typeof EventTypeSchema>;

export const EventInputSchema = z.object({
  eventName: z
    .string()
    .trim()
    .min(3, "Event name must be at least 3 characters.")
    .max(120, "Event name must be under 120 characters."),
  eventType: z
    .string()
    .trim()
    .min(2, "Please select or enter an event type.")
    .max(60, "Event type must be under 60 characters."),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid YYYY-MM-DD date."),
  budgetInr: z
    .number({ error: "Budget must be a valid number in INR." })
    .min(10000, "Minimum budget is ₹10,000.")
    .max(500000000, "Maximum supported budget is ₹50,00,00,000."),
  expectedGuests: z
    .number({ error: "Expected guests must be a valid number." })
    .int("Expected guests must be a whole number.")
    .min(10, "Minimum guest count is 10.")
    .max(100000, "Maximum supported guest count is 100,000."),
});

export type EventInput = z.infer<typeof EventInputSchema>;

export const PrioritySchema = z.enum(["Critical", "High", "Medium", "Low"]);
export type Priority = z.infer<typeof PrioritySchema>;

export const TaskPhaseSchema = z.enum([
  "Pre-Event",
  "Setup",
  "Live Operations",
  "Teardown",
]);
export type TaskPhase = z.infer<typeof TaskPhaseSchema>;

export const MastermindTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  phase: TaskPhaseSchema,
  priority: PrioritySchema,
  ownerRole: z.string().min(2),
  dependencies: z.array(z.string()),
  estimatedDurationHours: z.number().min(0.5),
  rationale: z.string().min(2),
});

export type MastermindTask = z.infer<typeof MastermindTaskSchema>;

export const MastermindOutputSchema = z.object({
  strategicSummary: z.string().min(10),
  criticalPathInsight: z.string().min(5),
  tasks: z.array(MastermindTaskSchema).min(5).max(16),
});

export type MastermindOutput = z.infer<typeof MastermindOutputSchema>;

export const TimelineSlotSchema = z.object({
  id: z.string().min(1),
  timeSlot: z.string().min(2),
  durationLabel: z.string().min(2),
  title: z.string().min(2),
  ownerRole: z.string().min(2),
  stageOrArea: z.string().min(2),
  taskRefId: z.string().optional(),
  notes: z.string().min(2),
});

export type TimelineSlot = z.infer<typeof TimelineSlotSchema>;

export const BudgetCategoryItemSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(2),
  allocatedInr: z.number().min(0),
  percentage: z.number().min(0).max(100),
  rationale: z.string().min(2),
  vendorTip: z.string().min(2),
});

export type BudgetCategoryItem = z.infer<typeof BudgetCategoryItemSchema>;

export const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  category: z.string().min(2),
  dueWindow: z.string().min(2),
  priority: PrioritySchema,
  ownerRole: z.string().min(2),
  estimatedCostInr: z.number().min(0),
  completed: z.boolean(),
});

export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;

export const WorkhorseOutputSchema = z.object({
  executionSummary: z.string().min(10),
  timeline: z.array(TimelineSlotSchema).min(3).max(24),
  budgetBreakdown: z.array(BudgetCategoryItemSchema).min(3).max(15),
  totalAllocatedInr: z.number().min(0),
  contingencyReserveInr: z.number().min(0),
  checklist: z.array(ChecklistItemSchema).min(4).max(28),
});

export type WorkhorseOutput = z.infer<typeof WorkhorseOutputSchema>;

export const RiskCategorySchema = z.enum([
  "Budget Overrun",
  "Schedule Conflict",
  "Missing Task",
  "Logistics & Capacity",
  "Safety & Compliance",
]);

export const RiskSeveritySchema = z.enum(["Critical", "High", "Medium", "Low"]);

export const RiskItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  category: RiskCategorySchema,
  severity: RiskSeveritySchema,
  description: z.string().min(5),
  impactedItem: z.string().min(2),
  recommendedCorrection: z.string().min(5),
  resolvedByRevision: z.boolean(),
});

export type RiskItem = z.infer<typeof RiskItemSchema>;

export const DevilsAdvocateOutputSchema = z.object({
  overallVerdict: z.enum([
    "APPROVED",
    "REVISIONS_REQUIRED",
    "HIGH_RISK",
  ]),
  confidenceScore: z.number().min(0).max(100),
  executiveCritique: z.string().min(10),
  correctionsRequired: z.boolean(),
  budgetAudit: z.object({
    status: z.enum(["BALANCED", "TIGHT", "OVERRUN"]),
    totalAllocatedInr: z.number().min(0),
    budgetInr: z.number().min(0),
    deltaInr: z.number(),
    auditNote: z.string().min(5),
  }),
  risks: z.array(RiskItemSchema).min(2).max(20),
  correctionDirectives: z.array(z.string()),
});

export type DevilsAdvocateOutput = z.infer<typeof DevilsAdvocateOutputSchema>;

export const AgentIdentifierSchema = z.enum([
  "MASTERMIND",
  "WORKHORSE",
  "DEVILS_ADVOCATE",
  "REVISION_SYNC",
]);

export type AgentIdentifier = z.infer<typeof AgentIdentifierSchema>;

export const AgentTraceStepSchema = z.object({
  agent: AgentIdentifierSchema,
  stepNumber: z.number().int().min(1),
  title: z.string(),
  status: z.enum(["completed", "revised", "warning", "running"]),
  durationMs: z.number().min(0),
  summary: z.string(),
  highlights: z.array(z.string()),
});

export type AgentTraceStep = z.infer<typeof AgentTraceStepSchema>;

export const EventPlanResultSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  mode: z.enum(["gemini", "demo"]),
  modelUsed: z.string().min(1),
  fallbackReason: z.string().optional(),
  input: EventInputSchema,
  agentTrace: z.array(AgentTraceStepSchema).min(3),
  mastermind: MastermindOutputSchema,
  workhorse: WorkhorseOutputSchema,
  devilsAdvocate: DevilsAdvocateOutputSchema,
  revisionApplied: z.object({
    triggered: z.boolean(),
    summary: z.string(),
    changesApplied: z.array(z.string()),
  }),
  metrics: z.object({
    totalAllocatedInr: z.number(),
    remainingBudgetInr: z.number(),
    contingencyInr: z.number(),
    utilizationPercent: z.number(),
    taskCount: z.number().int(),
    criticalRisksCount: z.number().int(),
  }),
});

export type EventPlanResult = z.infer<typeof EventPlanResultSchema>;

export const StreamProgressEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("agent_status"),
    agent: AgentIdentifierSchema,
    status: z.enum(["running", "completed", "warning", "revised"]),
    message: z.string(),
    durationMs: z.number().optional(),
  }),
  z.object({
    type: z.literal("plan_complete"),
    plan: EventPlanResultSchema,
  }),
  z.object({
    type: z.literal("error"),
    error: z.string(),
  }),
]);

export type StreamProgressEvent = z.infer<typeof StreamProgressEventSchema>;

const STRIPPED_JSON_SCHEMA_KEYS = new Set([
  "$schema",
  "minLength",
  "maxLength",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "minItems",
  "maxItems",
  "pattern",
  "format",
]);

function sanitizeJsonSchemaForGemini(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(sanitizeJsonSchemaForGemini);
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node)) {
      if (STRIPPED_JSON_SCHEMA_KEYS.has(key)) continue;
      out[key] = sanitizeJsonSchemaForGemini(value);
    }
    return out;
  }
  return node;
}

/**
 * Converts a Zod schema into a lightweight Gemini-compatible JSON Schema
 * (stripping numeric/length/array bounds that trigger grammar state limits
 * while preserving full Zod runtime validation on parse).
 */
export function toGeminiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const raw = z.toJSONSchema(schema);
  return sanitizeJsonSchemaForGemini(raw) as Record<string, unknown>;
}
