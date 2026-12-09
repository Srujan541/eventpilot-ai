import { connection } from "next/server";
import {
  getModelCandidates,
  isGeminiConfigured,
} from "@/lib/agents/gemini-client";

export async function GET() {
  await connection();

  return Response.json({
    status: "ok",
    geminiConfigured: isGeminiConfigured(),
    models: getModelCandidates(),
    timestamp: new Date().toISOString(),
  });
}
