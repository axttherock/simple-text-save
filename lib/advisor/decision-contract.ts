import type { NewDecisionContract } from "@/lib/decision-contract";

export type DecisionContractDraft = Omit<NewDecisionContract, "actualOutcome">;

const MAX_CONTEXT_LENGTH = 16_000;

export const DECISION_CONTRACT_PLAYBOOK = `
You are turning an already-completed AYAM advisory conversation into a Decision Contract.

The contract is a compact commitment record, not another essay. Use only the supplied session context.
Never invent evidence, customer facts, financial results, deadlines, or certainty.

FIELD RULES
- recommendedAction: one concrete action, written as a decision the owner can make.
- strongestEvidence: the single strongest item that supports the action. If evidence is weak, say so plainly.
- evidenceStatus.known: only user-provided facts, cited external facts, or visible calculations.
- evidenceStatus.assumed: beliefs used in the recommendation that are not yet verified.
- evidenceStatus.missing: information that was not available and could materially affect the choice.
- evidenceStatus.needsVerification: the assumptions or facts that should be checked first.
- reversalThreshold: one specific observable condition that would change or reverse the recommendation.
- scenarios: concise downside, base, and upside descriptions. Do not invent numeric values.
- reversibilityScore: integer 1–10, where 1 is very hard to undo and 10 is very easy to undo.
- reversibilityLabel: plain-language label consistent with the score: 1–3 "Hard to undo", 4–7 "Somewhat reversible", 8–10 "Easy to undo".
- smallestSafeExperiment: the cheapest, shortest useful test before a larger commitment.
- stopCondition: a specific signal for stopping the experiment or action.
- reviewDate: ISO date YYYY-MM-DD. Choose a practical date based on the experiment; normally 2–8 weeks from today.
- expectedOutcome: one observable outcome to compare at the review date.

Keep every string concise and useful. Use an empty array when a status category has no supported item.
`;

export const DECISION_CONTRACT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    recommendedAction: { type: "string" },
    strongestEvidence: { type: "string" },
    evidenceStatus: {
      type: "object",
      additionalProperties: false,
      properties: {
        known: { type: "array", items: { type: "string" }, maxItems: 6 },
        assumed: { type: "array", items: { type: "string" }, maxItems: 6 },
        missing: { type: "array", items: { type: "string" }, maxItems: 6 },
        needsVerification: { type: "array", items: { type: "string" }, maxItems: 6 },
      },
      required: ["known", "assumed", "missing", "needsVerification"],
    },
    reversalThreshold: { type: "string" },
    scenarios: {
      type: "object",
      additionalProperties: false,
      properties: {
        downside: { type: "string" },
        base: { type: "string" },
        upside: { type: "string" },
      },
      required: ["downside", "base", "upside"],
    },
    reversibilityScore: { type: "integer", minimum: 1, maximum: 10 },
    reversibilityLabel: {
      type: "string",
      enum: ["Hard to undo", "Somewhat reversible", "Easy to undo"],
    },
    smallestSafeExperiment: { type: "string" },
    stopCondition: { type: "string" },
    reviewDate: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
    expectedOutcome: { type: "string" },
  },
  required: [
    "recommendedAction",
    "strongestEvidence",
    "evidenceStatus",
    "reversalThreshold",
    "scenarios",
    "reversibilityScore",
    "reversibilityLabel",
    "smallestSafeExperiment",
    "stopCondition",
    "reviewDate",
    "expectedOutcome",
  ],
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const allowed = new Set(keys);
  return Object.keys(value).every((key) => allowed.has(key));
}

function isText(value: unknown, maxLength = 1_200): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 6 && value.every((item) => isText(item, 600));
}

function validIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function reversibilityLabel(score: number): DecisionContractDraft["reversibilityLabel"] {
  if (score <= 3) return "Hard to undo";
  if (score <= 7) return "Somewhat reversible";
  return "Easy to undo";
}

export function isDecisionContractDraft(value: unknown): value is DecisionContractDraft {
  if (!isRecord(value)) return false;
  if (!hasOnlyKeys(value, [
    "recommendedAction",
    "strongestEvidence",
    "evidenceStatus",
    "reversalThreshold",
    "scenarios",
    "reversibilityScore",
    "reversibilityLabel",
    "smallestSafeExperiment",
    "stopCondition",
    "reviewDate",
    "expectedOutcome",
  ])) return false;

  if (!isRecord(value.evidenceStatus) || !hasOnlyKeys(value.evidenceStatus, [
    "known",
    "assumed",
    "missing",
    "needsVerification",
  ])) return false;
  if (!isRecord(value.scenarios) || !hasOnlyKeys(value.scenarios, ["downside", "base", "upside"])) {
    return false;
  }

  const score = value.reversibilityScore;
  return (
    isText(value.recommendedAction) &&
    isText(value.strongestEvidence) &&
    isTextList(value.evidenceStatus.known) &&
    isTextList(value.evidenceStatus.assumed) &&
    isTextList(value.evidenceStatus.missing) &&
    isTextList(value.evidenceStatus.needsVerification) &&
    isText(value.reversalThreshold) &&
    isText(value.scenarios.downside) &&
    isText(value.scenarios.base) &&
    isText(value.scenarios.upside) &&
    typeof score === "number" &&
    Number.isInteger(score) &&
    score >= 1 &&
    score <= 10 &&
    value.reversibilityLabel === reversibilityLabel(score) &&
    isText(value.smallestSafeExperiment) &&
    isText(value.stopCondition) &&
    validIsoDate(value.reviewDate) &&
    isText(value.expectedOutcome)
  );
}

export function normalizeDecisionContractDraft(value: DecisionContractDraft): DecisionContractDraft {
  return { ...value, reversibilityLabel: reversibilityLabel(value.reversibilityScore) };
}

export function validDecisionContractContext(value: unknown): value is string {
  return typeof value === "string" && value.trim().length >= 20 && value.length <= MAX_CONTEXT_LENGTH;
}
