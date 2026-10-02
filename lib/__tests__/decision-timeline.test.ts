import assert from "node:assert/strict";
import { test } from "node:test";

import { createDecisionContract, type DecisionContract } from "@/lib/decision-contract";
import { buildDecisionTimeline } from "@/lib/decision-timeline";
import type { JournalEntry } from "@/lib/journal";

function journal(
  id: string,
  followUpAt: string,
  outcome?: JournalEntry["outcome"],
): JournalEntry {
  return {
    id,
    question: `Question ${id}`,
    recommendation: `Recommendation ${id}`,
    confidence: "MODERATE",
    lowData: false,
    isMock: false,
    createdAt: `2026-09-${id === "due" ? "10" : "11"}T10:00:00.000Z`,
    followUpAt,
    outcome,
  };
}

function contract(
  id: string,
  reviewDate: string,
  review?: Partial<DecisionContract>,
): DecisionContract {
  return {
    ...createDecisionContract(
      {
        recommendedAction: `Action ${id}`,
        strongestEvidence: "A customer agreed to a pilot.",
        evidenceStatus: {
          known: ["Pilot interest"],
          assumed: ["Demand continues"],
          missing: [],
          needsVerification: [],
        },
        reversalThreshold: "No customer renews.",
        scenarios: {
          downside: "No renewal",
          base: "One renewal",
          upside: "Three renewals",
        },
        reversibilityScore: 8,
        reversibilityLabel: "Easy to undo",
        smallestSafeExperiment: "Run one pilot.",
        stopCondition: "Costs exceed the pilot cap.",
        reviewDate,
        expectedOutcome: `Expected ${id}`,
        source: "ayo_session",
      },
      new Date("2026-09-01T10:00:00.000Z"),
    ),
    id,
    ...review,
  };
}

const now = new Date("2026-10-02T12:00:00.000Z");

test("merges journal and contract records in review-priority order", () => {
  const items = buildDecisionTimeline(
    [
      journal("open", "2026-10-20T10:00:00.000Z"),
      journal("due", "2026-10-01T10:00:00.000Z"),
      journal("recorded", "2026-09-15T10:00:00.000Z", {
        action: "acted",
        result: "worked",
        recordedAt: "2026-09-16T10:00:00.000Z",
      }),
    ],
    [
      contract("upcoming", "2026-10-20"),
      contract("overdue", "2026-10-01"),
      contract("today", "2026-10-02"),
      contract("soon", "2026-10-06"),
      contract("reviewed", "2026-09-20", {
        actualOutcome: "The pilot renewed.",
        outcomeAssessment: "as_expected",
        reviewedAt: "2026-09-22T10:00:00.000Z",
      }),
    ],
    now,
  );

  assert.deepEqual(
    items.map(({ key, status }) => [key, status]),
    [
      ["contract:overdue", "overdue"],
      ["contract:today", "due_today"],
      ["journal:due", "journal_due"],
      ["contract:soon", "due_soon"],
      ["contract:upcoming", "upcoming"],
      ["journal:open", "journal_open"],
      ["contract:reviewed", "reviewed"],
      ["journal:recorded", "journal_recorded"],
    ],
  );
});

test("keeps colliding source IDs distinct and does not invent cross-source metadata", () => {
  const [contractItem, journalItem] = buildDecisionTimeline(
    [journal("same-id", "2026-10-01T10:00:00.000Z")],
    [contract("same-id", "2026-10-01")],
    now,
  );

  assert.equal(contractItem.key, "contract:same-id");
  assert.equal(contractItem.kind, "contract");
  assert.equal(Object.hasOwn(contractItem, "confidence"), false);
  assert.equal(Object.hasOwn(contractItem, "feedback"), false);
  assert.equal(Object.hasOwn(contractItem, "outcome"), false);

  assert.equal(journalItem.key, "journal:same-id");
  assert.equal(journalItem.kind, "journal");
  assert.equal(Object.hasOwn(journalItem, "source"), false);
  assert.equal(Object.hasOwn(journalItem, "reversibilityScore"), false);
  assert.equal(Object.hasOwn(journalItem, "outcomeAssessment"), false);
});

test("sorts records with the same actionable status by their next review time", () => {
  const items = buildDecisionTimeline(
    [
      journal("later", "2026-10-01T18:00:00.000Z"),
      journal("earlier", "2026-10-01T08:00:00.000Z"),
    ],
    [],
    now,
  );

  assert.deepEqual(items.map((item) => item.key), ["journal:earlier", "journal:later"]);
});
