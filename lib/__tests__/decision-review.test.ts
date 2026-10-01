import assert from "node:assert/strict";
import { test } from "node:test";

import { createDecisionContract, type DecisionContract } from "@/lib/decision-contract";
import {
  decisionReviewStatus,
  reviewSummary,
  sortByReviewPriority,
} from "@/lib/decision-review";

function contract(
  id: string,
  reviewDate: string,
  assumed: string[],
  review?: Partial<DecisionContract>,
): DecisionContract {
  return {
    ...createDecisionContract({
      recommendedAction: `Test decision ${id}`,
      strongestEvidence: "A customer agreed to a pilot.",
      evidenceStatus: { known: ["Pilot interest"], assumed, missing: [], needsVerification: [] },
      reversalThreshold: "No customer renews.",
      scenarios: { downside: "No renewal", base: "One renewal", upside: "Three renewals" },
      reversibilityScore: 8,
      reversibilityLabel: "Easy to undo",
      smallestSafeExperiment: "Run one pilot.",
      stopCondition: "Costs exceed the pilot cap.",
      reviewDate,
      expectedOutcome: "At least one renewal.",
      source: "ayo_session",
    }, new Date("2026-09-01T10:00:00Z")),
    id,
    ...review,
  };
}

const now = new Date("2026-10-01T12:00:00Z");

test("classifies overdue, due-today, due-soon, upcoming, and reviewed contracts", () => {
  assert.equal(decisionReviewStatus(contract("a", "2026-09-30", []), now), "overdue");
  assert.equal(decisionReviewStatus(contract("b", "2026-10-01", []), now), "due_today");
  assert.equal(decisionReviewStatus(contract("c", "2026-10-07", []), now), "due_soon");
  assert.equal(decisionReviewStatus(contract("d", "2026-10-09", []), now), "upcoming");
  assert.equal(decisionReviewStatus(contract("e", "2026-09-01", [], {
    actualOutcome: "The pilot renewed.",
    outcomeAssessment: "as_expected",
  }), now), "reviewed");
});

test("prioritizes overdue reviews before upcoming and completed records", () => {
  const reviewed = contract("reviewed", "2026-09-01", [], { reviewedAt: "2026-09-10T10:00:00Z" });
  const upcoming = contract("upcoming", "2026-11-01", []);
  const overdue = contract("overdue", "2026-09-20", []);
  assert.deepEqual(sortByReviewPriority([reviewed, upcoming, overdue], now).map((item) => item.id), [
    "overdue",
    "upcoming",
    "reviewed",
  ]);
});

test("summarizes outcomes and only surfaces patterns repeated across contracts", () => {
  const contracts = [
    contract("one", "2026-09-20", ["Customer demand holds"], {
      actualOutcome: "Renewed",
      outcomeAssessment: "better_than_expected",
      reviewedAt: "2026-09-25T10:00:00Z",
    }),
    contract("two", "2026-10-05", ["Lead conversion stays stable"]),
    contract("three", "2026-11-01", ["Supplier timing holds"]),
  ];
  const summary = reviewSummary(contracts, now);
  assert.equal(summary.reviewed, 1);
  assert.equal(summary.overdue, 0);
  assert.equal(summary.dueSoon, 1);
  assert.equal(summary.betterThanExpected, 1);
  assert.deepEqual(summary.recurringPatterns, [{ label: "Demand needs verification", count: 2 }]);
});
