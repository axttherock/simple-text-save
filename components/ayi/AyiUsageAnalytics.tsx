"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import type { AyiCalculatorSlug } from "@/lib/ayi/catalog";

type AyiUsageEvent =
  | "calculator_opened"
  | "calculator_started"
  | "calculator_completed"
  | "explanation_expanded"
  | "advisory_cta_clicked"
  | "exited_before_start"
  | "exited_before_complete"
  | "exited_after_complete";

interface AyiAnalyticsContextValue {
  markCompleted: () => void;
  markExplanationExpanded: () => void;
  markAdvisoryCtaClicked: () => void;
}

const AyiAnalyticsContext = createContext<AyiAnalyticsContextValue | null>(null);

function sendAyiUsageEvent(
  event: AyiUsageEvent,
  calculator: AyiCalculatorSlug,
  useBeacon = false,
) {
  const body = JSON.stringify({ event, calculator });

  if (useBeacon && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/ayi-analytics", new Blob([body], { type: "application/json" }));
    return;
  }

  void fetch("/api/ayi-analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Analytics must never interrupt a calculator or surface an error to the user.
  });
}

interface AyiUsageAnalyticsProps {
  calculator: AyiCalculatorSlug;
  children: ReactNode;
}

export default function AyiUsageAnalytics({ calculator, children }: AyiUsageAnalyticsProps) {
  const started = useRef(false);
  const completed = useRef(false);
  const expanded = useRef(false);

  const markStarted = useCallback(() => {
    if (started.current) return;
    started.current = true;
    sendAyiUsageEvent("calculator_started", calculator);
  }, [calculator]);

  const markCompleted = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    sendAyiUsageEvent("calculator_completed", calculator);
  }, [calculator]);

  const markExplanationExpanded = useCallback(() => {
    if (expanded.current) return;
    expanded.current = true;
    sendAyiUsageEvent("explanation_expanded", calculator);
  }, [calculator]);

  const markAdvisoryCtaClicked = useCallback(() => {
    sendAyiUsageEvent("advisory_cta_clicked", calculator);
  }, [calculator]);

  useEffect(() => {
    sendAyiUsageEvent("calculator_opened", calculator);

    function recordExit() {
      const event: AyiUsageEvent = completed.current
        ? "exited_after_complete"
        : started.current
          ? "exited_before_complete"
          : "exited_before_start";
      sendAyiUsageEvent(event, calculator, true);
    }

    window.addEventListener("pagehide", recordExit);
    return () => window.removeEventListener("pagehide", recordExit);
  }, [calculator]);

  const value = useMemo(
    () => ({ markCompleted, markExplanationExpanded, markAdvisoryCtaClicked }),
    [markAdvisoryCtaClicked, markCompleted, markExplanationExpanded],
  );

  return (
    <AyiAnalyticsContext.Provider value={value}>
      <div
        className="ayi-calculator-analytics-boundary"
        onInputCapture={markStarted}
        onChangeCapture={markStarted}
        onClickCapture={markStarted}
      >
        {children}
      </div>
    </AyiAnalyticsContext.Provider>
  );
}

export function useAyiUsageAnalytics(): AyiAnalyticsContextValue {
  return (
    useContext(AyiAnalyticsContext) ?? {
      markCompleted: () => undefined,
      markExplanationExpanded: () => undefined,
      markAdvisoryCtaClicked: () => undefined,
    }
  );
}
