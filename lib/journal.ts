"use client";

// ============================================================
// AYAM — Phase 5: Monitoring, Retention & Learning Loop
//
// Every answer Ayam gives is written to a local decision journal
// so the user can come back, say what actually happened, and see
// whether Ayam's advice is earning its keep.
//
// Storage is localStorage only — same privacy promise as the
// profile: nothing leaves the browser.
// ============================================================

import { ConfidenceLevel, DecisionOutput } from "@/lib/types";

const JOURNAL_KEY = "ayam_decision_journal";
const MAX_ENTRIES = 50;
/** How long after an answer we ask "what happened?" */
export const FOLLOW_UP_DAYS = 7;

export type Feedback = "helpful" | "not_helpful";
export type ActionTaken = "acted" | "did_not_act" | "still_deciding";
export type Outcome = "worked" | "did_not_work" | "too_early";

export interface JournalOutcome {
  action: ActionTaken;
  result?: Outcome;
  note?: string;
  recordedAt: string;
}

export interface JournalEntry {
  id: string;
  question: string;
  recommendation: string;
  confidence: ConfidenceLevel;
  lowData: boolean;
  isMock: boolean;
  createdAt: string;
  /** ISO date when we should ask how it went. */
  followUpAt: string;
  feedback?: Feedback;
  outcome?: JournalOutcome;
}

export interface JournalStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function browserStorage(): JournalStorage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

function read(storage: JournalStorage | null = browserStorage()): JournalEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(JOURNAL_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is JournalEntry => Boolean(
      entry &&
      typeof entry === "object" &&
      typeof entry.id === "string" &&
      typeof entry.question === "string" &&
      typeof entry.recommendation === "string" &&
      typeof entry.createdAt === "string" &&
      typeof entry.followUpAt === "string" &&
      typeof entry.confidence === "string" &&
      typeof entry.lowData === "boolean" &&
      typeof entry.isMock === "boolean",
    ));
  } catch {
    return [];
  }
}

function write(entries: JournalEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    /* storage full or blocked — journalling is best-effort, never fatal */
  }
}

/** Newest first. */
export function listEntries(storage: JournalStorage | null = browserStorage()): JournalEntry[] {
  return read(storage);
}

export function recordDecision(decision: DecisionOutput): JournalEntry {
  const now = new Date();
  const followUp = new Date(now.getTime() + FOLLOW_UP_DAYS * 24 * 60 * 60 * 1000);
  const entry: JournalEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    question: decision.fullResult.question,
    recommendation: decision.fullResult.lowDataFlag
      ? "No reliable answer was found — Ayam said so rather than guessing."
      : decision.primaryRecommendation,
    confidence: decision.fullResult.confidence,
    lowData: decision.fullResult.lowDataFlag,
    isMock: decision.fullResult.isMock,
    createdAt: now.toISOString(),
    followUpAt: followUp.toISOString(),
  };
  write([entry, ...read()]);
  return entry;
}

export function setFeedback(id: string, feedback: Feedback): JournalEntry[] {
  const next = read().map((e) => (e.id === id ? { ...e, feedback } : e));
  write(next);
  return next;
}

export function setOutcome(
  id: string,
  outcome: Omit<JournalOutcome, "recordedAt">,
): JournalEntry[] {
  const next = read().map((e) =>
    e.id === id ? { ...e, outcome: { ...outcome, recordedAt: new Date().toISOString() } } : e,
  );
  write(next);
  return next;
}

export function snoozeFollowUp(id: string, days = FOLLOW_UP_DAYS): JournalEntry[] {
  const later = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const next = read().map((e) => (e.id === id ? { ...e, followUpAt: later } : e));
  write(next);
  return next;
}

export function clearJournal(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(JOURNAL_KEY);
}

/** Entries whose follow-up date has passed and that have no outcome yet. */
export function dueFollowUps(entries: JournalEntry[] = read()): JournalEntry[] {
  const now = Date.now();
  return entries.filter((e) => !e.outcome && new Date(e.followUpAt).getTime() <= now);
}

export interface LearningSummary {
  total: number;
  withOutcome: number;
  acted: number;
  worked: number;
  didNotWork: number;
  helpful: number;
  notHelpful: number;
  /** Plain-language read of the record so far, or null when it's too early to say. */
  plainRead: string | null;
}

export function learningSummary(entries: JournalEntry[] = read()): LearningSummary {
  const withOutcome = entries.filter((e) => e.outcome);
  const acted = withOutcome.filter((e) => e.outcome?.action === "acted").length;
  const worked = withOutcome.filter((e) => e.outcome?.result === "worked").length;
  const didNotWork = withOutcome.filter((e) => e.outcome?.result === "did_not_work").length;
  const helpful = entries.filter((e) => e.feedback === "helpful").length;
  const notHelpful = entries.filter((e) => e.feedback === "not_helpful").length;

  const judged = worked + didNotWork;
  let plainRead: string | null = null;
  if (judged >= 3) {
    plainRead =
      worked > didNotWork
        ? `Of the ${judged} decisions you've judged, ${worked} went the way Ayam suggested. Useful so far — keep testing cheaply before big bets.`
        : `Of the ${judged} decisions you've judged, only ${worked} went the way Ayam suggested. Treat these answers as one opinion among several.`;
  }

  return {
    total: entries.length,
    withOutcome: withOutcome.length,
    acted,
    worked,
    didNotWork,
    helpful,
    notHelpful,
    plainRead,
  };
}
