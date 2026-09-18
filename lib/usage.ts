"use client";

// ============================================================
// AYAM — Usage Tracker (Phase 2)
// Tracks the number of queries asked locally using localStorage
// to scaffold monetization without needing user auth.
// ============================================================

const USAGE_KEY = "ayam_queries_used";
export const FREE_TIER_LIMIT = 3;

export function getQueriesUsed(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    return raw ? parseInt(raw, 10) : 0;
  } catch {
    return 0;
  }
}

export function incrementQueriesUsed(): number {
  if (typeof window === "undefined") return 0;
  try {
    const current = getQueriesUsed();
    const newCount = current + 1;
    localStorage.setItem(USAGE_KEY, newCount.toString());
    return newCount;
  } catch {
    return 0;
  }
}

export function hasReachedLimit(): boolean {
  return getQueriesUsed() >= FREE_TIER_LIMIT;
}

export function resetUsage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USAGE_KEY);
}
