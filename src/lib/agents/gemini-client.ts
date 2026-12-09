import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import { toGeminiJsonSchema } from "@/lib/schemas/event";

const DEFAULT_MODEL_CANDIDATES = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.7-flash",
];

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}

export function getModelCandidates(preferredModel?: string): string[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const ordered = [
    ...(preferredModel ? [preferredModel] : []),
    ...(envModel ? [envModel] : []),
    ...DEFAULT_MODEL_CANDIDATES,
  ];
  return Array.from(new Set(ordered));
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  return trimmed;
}

function shouldFallbackToNextModel(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("404") ||
    msg.includes("not found") ||
    msg.includes("not supported") ||
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit") ||
    msg.includes("quota") ||
    msg.includes("timeout") ||
    msg.includes("aborted")
  );
}

function isThinkingUnsupportedError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("thinking") &&
    (msg.includes("not supported") ||
      msg.includes("invalid") ||
      msg.includes("unknown"))
  );
}

export interface StructuredGenerationOptions<T> {
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
  thinkingBudget?: number;
  preferredModel?: string;
}

export interface StructuredGenerationResult<T> {
  data: T;
  modelUsed: string;
  durationMs: number;
}

export async function generateStructuredWithGemini<T>({
  systemInstruction,
  prompt,
  schema,
  temperature = 0.35,
  thinkingBudget = 256,
  preferredModel,
}: StructuredGenerationOptions<T>): Promise<StructuredGenerationResult<T>> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const jsonSchema = toGeminiJsonSchema(schema);
  const candidates = getModelCandidates(preferredModel);

  let lastError: unknown;

  for (const model of candidates) {
    const start = Date.now();
    try {
      const baseConfig = {
        systemInstruction,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        temperature,
        abortSignal: AbortSignal.timeout(25000),
      };

      let response;
      try {
        response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            ...baseConfig,
            thinkingConfig: { thinkingBudget },
          },
        });
      } catch (thinkingErr) {
        if (!isThinkingUnsupportedError(thinkingErr)) {
          throw thinkingErr;
        }
        response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: baseConfig,
        });
      }

      const rawText = response.text;
      if (!rawText) {
        throw new Error(`Model ${model} returned empty response text.`);
      }

      const parsedJson = JSON.parse(extractJsonText(rawText));
      const validated = schema.parse(parsedJson);

      return {
        data: validated,
        modelUsed: model,
        durationMs: Date.now() - start,
      };
    } catch (error) {
      lastError = error;
      if (shouldFallbackToNextModel(error)) {
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini model candidates failed.");
}
