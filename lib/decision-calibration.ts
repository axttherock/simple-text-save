import type {
  ConditionResult,
  DecisionContract,
  DecisionOutcomeAssessment,
  LessonTheme,
} from "@/lib/decision-contract";

const DAY_MS = 24 * 60 * 60 * 1_000;

export type ReversibilityBand = "hard" | "partial" | "easy";

export interface OutcomeBreakdown {
  reviewed: number;
  betterThanExpected: number;
  asExpected: number;
  worseThanExpected: number;
}

export interface ConditionBreakdown {
  triggered: number;
  notTriggered: number;
  unclear: number;
}

export interface DecisionCalibrationSummary {
  reviewed: number;
  assumptions: { held: number; failed: number; unclear: number };
  failedAssumptions: Array<{ assumption: string; count: number }>;
  reversalThresholds: ConditionBreakdown;
  stopConditions: ConditionBreakdown;
  outcomesByReversibility: Record<ReversibilityBand, OutcomeBreakdown>;
  repeatedLessonThemes: Array<{ theme: LessonTheme; label: string; count: number }>;
  medianDaysToFirstReview: number | null;
  medianScheduleVarianceDays: number | null;
  reviewedOnOrBeforePlan: number;
  reviewedLate: number;
}

export const LESSON_THEME_LABELS: Record<LessonTheme, string> = {
  demand: "Customer demand",
  pricing_margin: "Pricing and margin",
  execution_capacity: "Execution and capacity",
  timing: "Timing",
  cash_flow: "Cash flow",
  evidence_quality: "Evidence quality",
  external_change: "External change",
  reversibility: "Reversibility",
  other: "Other",
};

function outcomeBreakdown(contracts: DecisionContract[]): OutcomeBreakdown {
  const outcomes = contracts
    .map((contract) => contract.outcomeAssessment)
    .filter((outcome): outcome is DecisionOutcomeAssessment => outcome !== null);
  return {
    reviewed: outcomes.length,
    betterThanExpected: outcomes.filter((outcome) => outcome === "better_than_expected").length,
    asExpected: outcomes.filter((outcome) => outcome === "as_expected").length,
    worseThanExpected: outcomes.filter((outcome) => outcome === "worse_than_expected").length,
  };
}

function conditionBreakdown(values: Array<ConditionResult | null>): ConditionBreakdown {
  return {
    triggered: values.filter((value) => value === "triggered").length,
    notTriggered: values.filter((value) => value === "not_triggered").length,
    unclear: values.filter((value) => value === "unclear").length,
  };
}

function reversibilityBand(score: number): ReversibilityBand {
  if (score <= 3) return "hard";
  if (score <= 7) return "partial";
  return "easy";
}

function normalized(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function calendarDay(value: string): number | null {
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const timestamp = new Date(`${day}T00:00:00Z`).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}

function daysBetween(from: string, to: string): number | null {
  const start = calendarDay(from);
  const end = calendarDay(to);
  return start === null || end === null ? null : Math.round((end - start) / DAY_MS);
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export function calibrationSummary(contracts: DecisionContract[]): DecisionCalibrationSummary {
  const reviewed = contracts.filter((contract) => contract.reviewedAt && contract.outcomeAssessment);
  const assumptionReviews = reviewed.flatMap((contract) => contract.assumptionReviews);
  const failedAssumptionMap = new Map<string, { assumption: string; contracts: Set<string> }>();
  for (const contract of reviewed) {
    for (const review of contract.assumptionReviews.filter((item) => item.result === "failed")) {
      const key = normalized(review.assumption);
      const existing = failedAssumptionMap.get(key) ?? { assumption: review.assumption.trim(), contracts: new Set<string>() };
      existing.contracts.add(contract.id);
      failedAssumptionMap.set(key, existing);
    }
  }

  const lessonCounts = new Map<LessonTheme, Set<string>>();
  for (const contract of reviewed) {
    for (const theme of new Set(contract.lessonThemes)) {
      const ids = lessonCounts.get(theme) ?? new Set<string>();
      ids.add(contract.id);
      lessonCounts.set(theme, ids);
    }
  }

  const timeToReview = reviewed
    .map((contract) => daysBetween(contract.createdAt, contract.reviewedAt!))
    .filter((value): value is number => value !== null && value >= 0);
  const scheduleVariance = reviewed
    .map((contract) => daysBetween(contract.reviewDate, contract.reviewedAt!))
    .filter((value): value is number => value !== null);

  const byBand: Record<ReversibilityBand, DecisionContract[]> = { hard: [], partial: [], easy: [] };
  for (const contract of reviewed) byBand[reversibilityBand(contract.reversibilityScore)].push(contract);

  return {
    reviewed: reviewed.length,
    assumptions: {
      held: assumptionReviews.filter((review) => review.result === "held").length,
      failed: assumptionReviews.filter((review) => review.result === "failed").length,
      unclear: assumptionReviews.filter((review) => review.result === "unclear").length,
    },
    failedAssumptions: [...failedAssumptionMap.values()]
      .map((item) => ({ assumption: item.assumption, count: item.contracts.size }))
      .sort((left, right) => right.count - left.count || left.assumption.localeCompare(right.assumption)),
    reversalThresholds: conditionBreakdown(reviewed.map((contract) => contract.reversalThresholdResult)),
    stopConditions: conditionBreakdown(reviewed.map((contract) => contract.stopConditionResult)),
    outcomesByReversibility: {
      hard: outcomeBreakdown(byBand.hard),
      partial: outcomeBreakdown(byBand.partial),
      easy: outcomeBreakdown(byBand.easy),
    },
    repeatedLessonThemes: [...lessonCounts.entries()]
      .map(([theme, ids]) => ({ theme, label: LESSON_THEME_LABELS[theme], count: ids.size }))
      .filter((item) => item.count >= 2)
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label)),
    medianDaysToFirstReview: median(timeToReview),
    medianScheduleVarianceDays: median(scheduleVariance),
    reviewedOnOrBeforePlan: scheduleVariance.filter((days) => days <= 0).length,
    reviewedLate: scheduleVariance.filter((days) => days > 0).length,
  };
}
