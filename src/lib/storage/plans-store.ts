"use client";

import { useSyncExternalStore } from "react";
import { INITIAL_SAMPLE_PLANS } from "@/lib/data/demo-plans";
import {
  EventPlanResultSchema,
  type EventPlanResult,
} from "@/lib/schemas/event";

const STORAGE_KEY = "eventpilot_plans_v1";
const STORAGE_CHANGE_EVENT = "eventpilot-plans-change";

let cachedRaw: string | null = null;
let cachedPlans: EventPlanResult[] = INITIAL_SAMPLE_PLANS;

function parseStoredPlans(raw: string | null): EventPlanResult[] {
  if (!raw) return INITIAL_SAMPLE_PLANS;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_SAMPLE_PLANS;
    }
    const valid = parsed
      .map((item) => EventPlanResultSchema.safeParse(item))
      .filter((res) => res.success)
      .map((res) => res.data);
    return valid.length > 0 ? valid : INITIAL_SAMPLE_PLANS;
  } catch {
    return INITIAL_SAMPLE_PLANS;
  }
}

function getPlansSnapshot(): EventPlanResult[] {
  if (typeof window === "undefined") {
    return INITIAL_SAMPLE_PLANS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedPlans = parseStoredPlans(raw);
    }
    return cachedPlans;
  } catch {
    return INITIAL_SAMPLE_PLANS;
  }
}

function getServerSnapshot(): EventPlanResult[] {
  return INITIAL_SAMPLE_PLANS;
}

function subscribeToPlans(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };

  const handleInternalChange = () => {
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_CHANGE_EVENT, handleInternalChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_CHANGE_EVENT, handleInternalChange);
  };
}

export function useStoredPlans(): EventPlanResult[] {
  return useSyncExternalStore(
    subscribeToPlans,
    getPlansSnapshot,
    getServerSnapshot
  );
}

export function updateStoredPlans(
  updater: (prev: EventPlanResult[]) => EventPlanResult[]
): EventPlanResult[] {
  const current = getPlansSnapshot();
  const next = updater(current);
  const serialized = JSON.stringify(next);

  cachedRaw = serialized;
  cachedPlans = next;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  }

  return next;
}

export function resetStoredPlans(): EventPlanResult[] {
  cachedRaw = null;
  cachedPlans = INITIAL_SAMPLE_PLANS;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  }

  return INITIAL_SAMPLE_PLANS;
}
