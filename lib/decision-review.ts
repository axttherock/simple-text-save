import type {
  DecisionContract,
  DecisionOutcomeAssessment,
} from "@/lib/decision-contract";

const DAY_MS = 24 * 60 * 60 * 1_000;

export type DecisionReviewStatus = "reviewed" | "overdue" | "due_today" | "due_soon" | "upcoming";

export interface DecisionReviewSummary {
  total: number;
  reviewed: number;
  overdue: number;
  dueSoon: number;
  betterThanExpected: number;
  asExpected: number;
  worseThanExpected: number;
  recurringPatterns: Array<{ label: string; count: number }>;
}

const PATTERNS: Array<{ label: string; terms: string[] }> = [
  { label: "Demand needs verification", terms: ["demand", "customer", "customers", "lead", "leads", "conversion"] },
  { label: "Costs or margins are uncertain", terms: ["cost", "costs", "margin", "margins", "price", "pricing"] },
  { label: "Capacity is a recurring constraint", terms: ["capacity", "workload", "staff", "hire", "hiring", "time"] },
  { label: "Timing assumptions keep appearing", terms: ["deadline", "timing", "timeline", "season", "month", "week"] },
];

function localDayAsUtc(value: Date): number {
  return Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());
}

export function daysUntilReview(reviewDate: string, now = new Date()): number {
  return Math.round((new Date(`${reviewDate}T00:00:00Z`).getTime() - localDayAsUtc(now)) / DAY_MS);
}

export function decisionReviewStatus(contract: DecisionContract, now = new Date()): DecisionReviewStatus {
  if (contract.reviewedAt || (contract.actualOutcome && contract.outcomeAssessment)) return "reviewed";
  const days = daysUntilReview(contract.reviewDate, now);
  if (days < 0) return "overdue";
  if (days === 0) return "due_today";
  if (days <= 7) return "due_soon";
  return "upcoming";
}

export function assessmentLabel(value: DecisionOutcomeAssessment): string {
  if (value === "better_than_expected") return "Better than expected";
  if (value === "worse_than_expected") return "Worse than expected";
  return "About as expected";
}

export function reviewSummary(
  contracts: DecisionContract[],
  now = new Date(),
): DecisionReviewSummary {
  const statuses = contracts.map((contract) => decisionReviewStatus(contract, now));
  const assessments = contracts.map((contract) => contract.outcomeAssessment).filter(Boolean);
  const recurringPatterns = PATTERNS.map((pattern) => {
    const count = contracts.filter((contract) => {
      const evidence = [
        ...contract.evidenceStatus.assumed,
        ...contract.evidenceStatus.missing,
        ...contract.evidenceStatus.needsVerification,
      ].join(" ").toLowerCase();
      return pattern.terms.some((term) => new RegExp(`\\b${term}\\b`, "i").test(evidence));
    }).length;
    return { label: pattern.label, count };
  }).filter((pattern) => pattern.count >= 2).sort((a, b) => b.count - a.count);

  return {
    total: contracts.length,
    reviewed: statuses.filter((status) => status === "reviewed").length,
    overdue: statuses.filter((status) => status === "overdue").length,
    dueSoon: statuses.filter((status) => status === "due_today" || status === "due_soon").length,
    betterThanExpected: assessments.filter((value) => value === "better_than_expected").length,
    asExpected: assessments.filter((value) => value === "as_expected").length,
    worseThanExpected: assessments.filter((value) => value === "worse_than_expected").length,
    recurringPatterns,
  };
}

const STATUS_ORDER: Record<DecisionReviewStatus, number> = {
  overdue: 0,
  due_today: 1,
  due_soon: 2,
  upcoming: 3,
  reviewed: 4,
};

export function sortByReviewPriority(contracts: DecisionContract[], now = new Date()): DecisionContract[] {
  return [...contracts].sort((left, right) => {
    const statusDifference = STATUS_ORDER[decisionReviewStatus(left, now)] - STATUS_ORDER[decisionReviewStatus(right, now)];
    if (statusDifference !== 0) return statusDifference;
    return left.reviewDate.localeCompare(right.reviewDate);
  });
}
