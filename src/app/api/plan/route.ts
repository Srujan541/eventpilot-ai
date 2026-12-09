import { NextRequest } from "next/server";
import { orchestrateEventPlan } from "@/lib/agents/orchestrator";
import { EventInputSchema } from "@/lib/schemas/event";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = EventInputSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const plan = await orchestrateEventPlan(parsed.data);
    return Response.json({ plan });
  } catch (error) {
    console.error("[/api/plan] Unexpected error:", error);
    return Response.json(
      { error: "Unable to orchestrate event plan." },
      { status: 500 }
    );
  }
}
