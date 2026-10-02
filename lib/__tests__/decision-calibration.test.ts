import assert from "node:assert/strict";
import { test } from "node:test";

import { calibrationSummary } from "@/lib/decision-calibration";
import {
  createDecisionContract,
  type AssumptionReview,
  type ConditionResult,
  type DecisionContract,
  type DecisionOutcomeAssessment,
  type LessonTheme,
} from "@/lib/decision-contract";

interface ReviewedContractOptions {
  id: string;
  score: number;
  outcome: DecisionOutcomeAssessment;
  createdAt?: string;
  reviewDate?: string;
  reviewedAt?: string;
  assumptionReviews?: AssumptionReview[];
  reversalThresholdResult?: ConditionResult;
  stopConditionResult?: ConditionResult;
  lessonThemes?: LessonTheme[];
}

function reviewedContract({
  id,
  score,
  outcome,
  createdAt = "2026-01-01T10:00:00.000Z",
  reviewDate = "2026-01-02",
  reviewedAt = "2026-01-02T10:00:00.000Z",
  assumptionReviews = [],
  reversalThresholdResult = "unclear",
  stopConditionResult = "unclear",
  lessonThemes = [],
}: ReviewedContractOptions): DecisionContract {
  const assumed = assumptionReviews.map((review) => review.assumption);
  return {
    ...createDecisionContract({
      recommendedAction: `Test decision ${id}`,
      strongestEvidence: "A customer agreed to a pilot.",
      evidenceStatus: { known: ["Pilot interest"], assumed, missing: [], needsVerification: [] },
      reversalThreshold: "No customer renews.",
      scenarios: { downside: "No renewal", base: "One renewal", upside: "Three renewals" },
      reversibilityScore: score,
      reversibilityLabel: score <= 3 ? "Hard to undo" : score <= 7 ? "Somewhat reversible" : "Easy to undo",
      smallestSafeExperiment: "Run one pilot.",
      stopCondition: "Costs exceed the pilot cap.",
      reviewDate,
      expectedOutcome: "At least one renewal.",
      source: "ayo_session",
    }, new Date(createdAt)),
    id,
    outcomeAssessment: outcome,
    actualOutcome: "The result was recorded.",
    assumptionReviews,
    reversalThresholdResult,
    stopConditionResult,
    lessonThemes,
    reviewedAt,
  };
}

test("segments every outcome across all three reversibility bands", () => {
  const outcomes: DecisionOutcomeAssessment[] = [
    "better_than_expected",
    "as_expected",
    "worse_than_expected",
  ];
  const contracts = [
    ...outcomes.map((outcome, index) => reviewedContract({ id: `hard-${index}`, score: index + 1, outcome })),
    ...outcomes.map((outcome, index) => reviewedContract({ id: `partial-${index}`, score: index + 4, outcome })),
    ...outcomes.map((outcome, index) => reviewedContract({ id: `easy-${index}`, score: index + 8, outcome })),
  ];

  const summary = calibrationSummary(contracts);
  assert.equal(summary.reviewed, 9);
  for (const band of ["hard", "partial", "easy"] as const) {
    assert.deepEqual(summary.outcomesByReversibility[band], {
      reviewed: 3,
      betterThanExpected: 1,
      asExpected: 1,
      worseThanExpected: 1,
    });
  }
});

test("deduplicates failed assumptions by contract and only reports repeated lesson themes", () => {
  const contracts = [
    reviewedContract({
      id: "one",
      score: 2,
      outcome: "worse_than_expected",
      assumptionReviews: [
        { assumption: "Demand holds", result: "failed" },
        { assumption: "Pricing holds", result: "held" },
      ],
      lessonThemes: ["demand", "timing"],
    }),
    reviewedContract({
      id: "two",
      score: 6,
      outcome: "as_expected",
      assumptionReviews: [
        { assumption: "  demand   holds ", result: "failed" },
        { assumption: "Supplier timing", result: "unclear" },
      ],
      lessonThemes: ["demand"],
    }),
    reviewedContract({
      id: "three",
      score: 9,
      outcome: "better_than_expected",
      assumptionReviews: [{ assumption: "DEMAND HOLDS", result: "failed" }],
      lessonThemes: ["cash_flow"],
    }),
  ];

  const summary = calibrationSummary(contracts);
  assert.deepEqual(summary.assumptions, { held: 1, failed: 3, unclear: 1 });
  assert.deepEqual(summary.failedAssumptions, [{ assumption: "Demand holds", count: 3 }]);
  assert.deepEqual(summary.repeatedLessonThemes, [{
    theme: "demand",
    label: "Customer demand",
    count: 2,
  }]);
});

test("summarizes explicit condition results and excludes unfinished reviews", () => {
  const reviewed = [
    reviewedContract({ id: "triggered", score: 3, outcome: "worse_than_expected", reversalThresholdResult: "triggered", stopConditionResult: "not_triggered" }),
    reviewedContract({ id: "clear", score: 5, outcome: "as_expected", reversalThresholdResult: "not_triggered", stopConditionResult: "triggered" }),
    reviewedContract({ id: "unclear", score: 8, outcome: "better_than_expected", reversalThresholdResult: "unclear", stopConditionResult: "unclear" }),
  ];
  const unfinished = {
    ...reviewedContract({ id: "unfinished", score: 8, outcome: "worse_than_expected", reversalThresholdResult: "triggered", stopConditionResult: "triggered" }),
    outcomeAssessment: null,
    reviewedAt: null,
  };

  const summary = calibrationSummary([...reviewed, unfinished]);
  assert.equal(summary.reviewed, 3);
  assert.deepEqual(summary.reversalThresholds, { triggered: 1, notTriggered: 1, unclear: 1 });
  assert.deepEqual(summary.stopConditions, { triggered: 1, notTriggered: 1, unclear: 1 });
});

test("calculates even-set medians for review timing and schedule variance", () => {
  const contracts = [
    reviewedContract({ id: "one", score: 2, outcome: "as_expected", createdAt: "2026-01-01T10:00:00.000Z", reviewDate: "2026-01-03", reviewedAt: "2026-01-02T10:00:00.000Z" }),
    reviewedContract({ id: "two", score: 5, outcome: "as_expected", createdAt: "2026-01-01T10:00:00.000Z", reviewDate: "2026-01-03", reviewedAt: "2026-01-04T10:00:00.000Z" }),
    reviewedContract({ id: "three", score: 8, outcome: "as_expected", createdAt: "2026-01-01T10:00:00.000Z", reviewDate: "2026-01-06", reviewedAt: "2026-01-06T10:00:00.000Z" }),
    reviewedContract({ id: "four", score: 10, outcome: "as_expected", createdAt: "2026-01-01T10:00:00.000Z", reviewDate: "2026-01-05", reviewedAt: "2026-01-08T10:00:00.000Z" }),
  ];

  const summary = calibrationSummary(contracts);
  assert.equal(summary.medianDaysToFirstReview, 4);
  assert.equal(summary.medianScheduleVarianceDays, 0.5);
  assert.equal(summary.reviewedOnOrBeforePlan, 2);
  assert.equal(summary.reviewedLate, 2);
});

test("returns neutral calibration values when no review is complete", () => {
  assert.deepEqual(calibrationSummary([]), {
    reviewed: 0,
    assumptions: { held: 0, failed: 0, unclear: 0 },
    failedAssumptions: [],
    reversalThresholds: { triggered: 0, notTriggered: 0, unclear: 0 },
    stopConditions: { triggered: 0, notTriggered: 0, unclear: 0 },
    outcomesByReversibility: {
      hard: { reviewed: 0, betterThanExpected: 0, asExpected: 0, worseThanExpected: 0 },
      partial: { reviewed: 0, betterThanExpected: 0, asExpected: 0, worseThanExpected: 0 },
      easy: { reviewed: 0, betterThanExpected: 0, asExpected: 0, worseThanExpected: 0 },
    },
    repeatedLessonThemes: [],
    medianDaysToFirstReview: null,
    medianScheduleVarianceDays: null,
    reviewedOnOrBeforePlan: 0,
    reviewedLate: 0,
  });
});
