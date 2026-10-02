export const DECISION_EVENTS = [
  "contract_saved",
  "review_hub_opened",
  "review_saved",
  "overdue_reviews_presented",
  "calendar_reminder_downloaded",
  "print_requested",
  "timeline_opened",
] as const;

export type DecisionLifecycleEvent = (typeof DECISION_EVENTS)[number];

const DECISION_EVENT_SET = new Set<string>(DECISION_EVENTS);

export function isDecisionLifecycleEvent(value: unknown): value is DecisionLifecycleEvent {
  return typeof value === "string" && DECISION_EVENT_SET.has(value);
}
