// ============================================================
// AYAM — Phase 4: the guide character ("Ayo")
//
// Ayo is a calm, plain-spoken companion. He never claims
// certainty the evidence doesn't support, never hypes, and
// always nudges towards a cheap test over a big bet.
// All copy lives here so tone stays consistent.
// ============================================================

import { ConfidenceLevel } from "@/lib/types";

export const GUIDE_NAME = "Ayo";
export const GUIDE_HIDDEN_KEY = "ayam_guide_hidden";

export type GuideContext =
  | "welcome"
  | "returning"
  | "thinking"
  | "result_high"
  | "result_moderate"
  | "result_low"
  | "insufficient"
  | "error"
  | "limit"
  | "profile"
  | "mock"
  | "followup";

export interface GuideLine {
  mood: "calm" | "thinking" | "careful" | "warm";
  text: string;
}

const LINES: Record<GuideContext, GuideLine> = {
  welcome: {
    mood: "warm",
    text: "Hello — I'm Ayo. Ask me a business question in plain words, and I'll come back with one recommendation and show you exactly where each number came from.",
  },
  returning: {
    mood: "calm",
    text: "Good to see you again. What are you weighing up today?",
  },
  thinking: {
    mood: "thinking",
    text: "Give me a moment — I'm reading public sources and checking whether they actually answer your question.",
  },
  result_high: {
    mood: "calm",
    text: "The evidence here lines up well. Still, read the risks before you commit money to it.",
  },
  result_moderate: {
    mood: "careful",
    text: "This is a reasonable read, not a certainty. Treat it as a direction to test rather than a fact to bank on.",
  },
  result_low: {
    mood: "careful",
    text: "I found something, but the evidence is thin. I'd run the cheap test below before spending anything serious.",
  },
  insufficient: {
    mood: "careful",
    text: "I'd rather say \"I don't know\" than invent a number. Nobody publishes reliable data on this — a few real conversations with customers will teach you more than I can here.",
  },
  error: {
    mood: "careful",
    text: "That didn't go through. Nothing is broken on your side — try asking again in a moment.",
  },
  limit: {
    mood: "warm",
    text: "That's all your free questions for now. Nothing you've saved is lost — it stays in this browser.",
  },
  profile: {
    mood: "warm",
    text: "Telling me your trade and your city makes my answers sharper. You can skip this and still ask anything.",
  },
  followup: {
    mood: "warm",
    text: "You have a decision from a while back. Telling me what actually happened costs you ten seconds — and it's the only way either of us learns whether the advice was any good.",
  },
  mock: {
    mood: "careful",
    text: "Heads up: this answer is practice data, not real research. Add a search key and I'll go and read real sources.",
  },
};

export function guideLine(context: GuideContext): GuideLine {
  return LINES[context];
}

/** Picks the right post-answer line from the overall confidence. */
export function contextForConfidence(
  confidence: ConfidenceLevel,
  lowDataFlag: boolean,
): GuideContext {
  if (lowDataFlag || confidence === "INSUFFICIENT") return "insufficient";
  if (confidence === "HIGH") return "result_high";
  if (confidence === "MODERATE") return "result_moderate";
  return "result_low";
}

export function isGuideHidden(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(GUIDE_HIDDEN_KEY) === "true";
}

export function setGuideHidden(hidden: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUIDE_HIDDEN_KEY, hidden ? "true" : "false");
}
