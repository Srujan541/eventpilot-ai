import { NextRequest } from "next/server";
import { orchestrateEventPlan } from "@/lib/agents/orchestrator";
import {
  EventInputSchema,
  type StreamProgressEvent,
} from "@/lib/schemas/event";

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

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: StreamProgressEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      try {
        await orchestrateEventPlan(parsed.data, sendEvent);
      } catch (error) {
        sendEvent({
          type: "error",
          error:
            error instanceof Error
              ? error.message
              : "Unexpected streaming orchestration error.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
