import type { AyoAdvice, AyoChart, AyoNumber } from "@/lib/advisor/types";

type ModelAdvice = Omit<AyoAdvice, "sources" | "usedLiveResearch">;

const STAGES = new Set(["CLARIFYING", "DIAGNOSING", "ADVISING", "PLANNING"]);
const CONFIDENCE_LEVELS = new Set(["HIGH", "MODERATE", "LOW", "INSUFFICIENT"]);
const NUMBER_KINDS = new Set(["FACT", "CALCULATION", "EXAMPLE", "ASSUMPTION"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isText(value: unknown, maxLength: number, allowEmpty = false): value is string {
  return (
    typeof value === "string" &&
    value.length <= maxLength &&
    (allowEmpty || value.trim().length > 0)
  );
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const allowed = new Set(keys);
  return Object.keys(value).every((key) => allowed.has(key));
}

function isNumberItem(value: unknown): value is AyoNumber {
  if (!isRecord(value)) return false;
  if (!hasOnlyKeys(value, ["label", "value", "explanation", "kind"])) return false;

  return (
    isText(value.label, 160) &&
    isText(value.value, 120) &&
    isText(value.explanation, 700) &&
    typeof value.kind === "string" &&
    NUMBER_KINDS.has(value.kind)
  );
}

function isChart(value: unknown): value is AyoChart {
  if (!isRecord(value)) return false;
  if (!hasOnlyKeys(value, ["title", "unit", "note", "items"])) return false;
  if (!isText(value.title, 180) || !isText(value.unit, 60) || !isText(value.note, 500)) {
    return false;
  }
  if (!Array.isArray(value.items) || value.items.length < 2 || value.items.length > 6) {
    return false;
  }

  return value.items.every((item) => {
    if (!isRecord(item) || !hasOnlyKeys(item, ["label", "value"])) return false;
    return (
      isText(item.label, 120) &&
      typeof item.value === "number" &&
      Number.isFinite(item.value) &&
      item.value >= 0
    );
  });
}

export function isModelAdvice(value: unknown): value is ModelAdvice {
  if (!isRecord(value)) return false;
  if (
    !hasOnlyKeys(value, [
      "reply",
      "stage",
      "decision",
      "assumptions",
      "numbers",
      "chart",
      "nextQuestion",
      "confidence",
    ])
  ) {
    return false;
  }

  return (
    isText(value.reply, 8_000) &&
    typeof value.stage === "string" &&
    STAGES.has(value.stage) &&
    (value.decision === null || isText(value.decision, 1_000)) &&
    Array.isArray(value.assumptions) &&
    value.assumptions.length <= 6 &&
    value.assumptions.every((item) => isText(item, 600)) &&
    Array.isArray(value.numbers) &&
    value.numbers.length <= 6 &&
    value.numbers.every(isNumberItem) &&
    (value.chart === null || isChart(value.chart)) &&
    (value.nextQuestion === null || isText(value.nextQuestion, 600)) &&
    typeof value.confidence === "string" &&
    CONFIDENCE_LEVELS.has(value.confidence)
  );
}
