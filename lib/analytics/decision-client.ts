"use client";

import type { DecisionLifecycleEvent } from "@/lib/analytics/decision-events";

export function trackDecisionEvent(event: DecisionLifecycleEvent, useBeacon = false): void {
  const body = JSON.stringify({ event });
  if (useBeacon && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/decision-analytics", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/decision-analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Measurement must never interrupt decision work or surface an error to the user.
  });
}
