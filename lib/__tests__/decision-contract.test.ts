import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createDecisionContract,
  listDecisionContracts,
  saveDecisionContract,
  type DecisionContractStorage,
} from "@/lib/decision-contract";
import {
  isDecisionContractDraft,
  reversibilityLabel,
} from "@/lib/advisor/decision-contract";

function memoryStorage(): DecisionContractStorage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  };
}

const base = {
  recommendedAction: "Run a 30-day pilot.",
  strongestEvidence: "Three customers agreed to test it.",
  evidenceStatus: { known: ["Demand exists"], assumed: ["Price holds"], missing: [], needsVerification: ["Retention"] },
  reversalThreshold: "Fewer than two customers renew.",
  scenarios: { downside: "No renewals", base: "Two renewals", upside: "All renew" },
  reversibilityScore: 8,
  reversibilityLabel: "Easy to undo",
  smallestSafeExperiment: "Serve three customers manually.",
  stopCondition: "Acquisition cost exceeds first-year margin.",
  reviewDate: "2026-10-28",
  expectedOutcome: "At least two renewals.",
};

test("creates and locally stores a complete Decision Contract", () => {
  const storage = memoryStorage();
  const created = createDecisionContract({ ...base, source: "pressure_test" }, new Date("2026-09-28T10:00:00Z"));
  assert.equal(created.actualOutcome, null);
  assert.equal(created.outcomeAssessment, null);
  assert.deepEqual(created.assumptionReviews, []);
  assert.equal(created.reversalThresholdResult, null);
  assert.equal(created.stopConditionResult, null);
  assert.deepEqual(created.lessonThemes, []);
  assert.equal(created.reviewedAt, null);
  assert.equal(created.source, "pressure_test");
  assert.equal(created.createdAt, created.updatedAt);
  saveDecisionContract(created, storage, new Date("2026-09-28T11:00:00Z"));
  assert.equal(listDecisionContracts(storage)[0].updatedAt, "2026-09-28T11:00:00.000Z");
});

test("rejects a reversibility score outside 1–10", () => {
  assert.throws(
    () => createDecisionContract({ ...base, source: "ayo_session", reversibilityScore: 11 }),
    /1 to 10/,
  );
});

test("accepts a complete generated draft and derives its plain-language label", () => {
  assert.equal(isDecisionContractDraft(base), true);
  assert.equal(reversibilityLabel(2), "Hard to undo");
  assert.equal(reversibilityLabel(6), "Somewhat reversible");
  assert.equal(reversibilityLabel(9), "Easy to undo");
});

test("rejects a generated draft whose label contradicts its reversibility score", () => {
  assert.equal(
    isDecisionContractDraft({ ...base, reversibilityLabel: "Hard to undo" }),
    false,
  );
});

test("rejects an empty required field before local persistence", () => {
  assert.throws(
    () => createDecisionContract({ ...base, source: "ayo_session", recommendedAction: "   " }),
    /required fields cannot be empty/,
  );
});

test("migrates a Phase B record with local Phase C defaults", () => {
  const values = new Map<string, string>();
  values.set("ayam_decision_contracts", JSON.stringify([{
    ...base,
    id: "legacy-contract",
    actualOutcome: null,
    createdAt: "2026-09-28T10:00:00.000Z",
    updatedAt: "2026-09-28T10:00:00.000Z",
  }]));
  const storage: DecisionContractStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  };

  const migrated = listDecisionContracts(storage)[0];
  assert.equal(migrated.source, "legacy");
  assert.equal(migrated.outcomeAssessment, null);
  assert.equal(migrated.whatChanged, null);
  assert.equal(migrated.lessonLearned, null);
  assert.deepEqual(migrated.assumptionReviews, []);
  assert.equal(migrated.reversalThresholdResult, null);
  assert.equal(migrated.stopConditionResult, null);
  assert.deepEqual(migrated.lessonThemes, []);
  assert.equal(migrated.reviewedAt, null);
});

test("persists a complete Phase C review locally", () => {
  const storage = memoryStorage();
  const created = createDecisionContract(
    { ...base, source: "ayo_session" },
    new Date("2026-09-28T10:00:00Z"),
  );
  saveDecisionContract({
    ...created,
    actualOutcome: "Two customers renewed.",
    outcomeAssessment: "as_expected",
    whatChanged: "The pilot took one week longer than planned.",
    lessonLearned: "Measure onboarding time before scaling.",
    assumptionReviews: [{ assumption: "Price holds", result: "held" }],
    reversalThresholdResult: "not_triggered",
    stopConditionResult: "unclear",
    lessonThemes: ["timing", "evidence_quality"],
    reviewedAt: "2026-10-28T10:00:00.000Z",
  }, storage, new Date("2026-10-28T10:00:00Z"));

  const reviewed = listDecisionContracts(storage)[0];
  assert.equal(reviewed.actualOutcome, "Two customers renewed.");
  assert.equal(reviewed.outcomeAssessment, "as_expected");
  assert.equal(reviewed.whatChanged, "The pilot took one week longer than planned.");
  assert.equal(reviewed.lessonLearned, "Measure onboarding time before scaling.");
  assert.deepEqual(reviewed.assumptionReviews, [{ assumption: "Price holds", result: "held" }]);
  assert.equal(reviewed.reversalThresholdResult, "not_triggered");
  assert.equal(reviewed.stopConditionResult, "unclear");
  assert.deepEqual(reviewed.lessonThemes, ["timing", "evidence_quality"]);
  assert.equal(reviewed.reviewedAt, "2026-10-28T10:00:00.000Z");
});

test("preserves the first review timestamp when a completed review is edited", () => {
  const storage = memoryStorage();
  const created = createDecisionContract(
    { ...base, source: "ayo_session" },
    new Date("2026-09-28T10:00:00Z"),
  );
  saveDecisionContract(created, storage, new Date("2026-09-28T11:00:00Z"));
  const firstReview = saveDecisionContract({
    ...created,
    actualOutcome: "Two customers renewed.",
    outcomeAssessment: "as_expected",
    assumptionReviews: [{ assumption: "Price holds", result: "held" }],
    reversalThresholdResult: "not_triggered",
    stopConditionResult: "not_triggered",
    reviewedAt: "2026-10-28T10:00:00.000Z",
  }, storage, new Date("2026-10-28T10:00:00Z"));
  const edited = saveDecisionContract({
    ...firstReview,
    actualOutcome: "Two customers renewed and one expanded.",
    reviewedAt: "2026-11-05T10:00:00.000Z",
  }, storage, new Date("2026-11-05T10:00:00Z"));

  assert.equal(edited.reviewedAt, "2026-10-28T10:00:00.000Z");
  assert.equal(listDecisionContracts(storage)[0].reviewedAt, "2026-10-28T10:00:00.000Z");
});

test("rejects assumption reviews that do not uniquely match a recorded assumption", () => {
  const created = createDecisionContract({ ...base, source: "ayo_session" });
  assert.throws(
    () => saveDecisionContract({
      ...created,
      assumptionReviews: [{ assumption: "An assumption that was never recorded", result: "failed" }],
    }, memoryStorage()),
    /unique and match/,
  );
  assert.throws(
    () => saveDecisionContract({
      ...created,
      assumptionReviews: [
        { assumption: "Price holds", result: "held" },
        { assumption: "  price   holds  ", result: "failed" },
      ],
    }, memoryStorage()),
    /unique and match/,
  );
});

test("rejects invalid review condition values and lesson themes", () => {
  const created = createDecisionContract({ ...base, source: "ayo_session" });
  assert.throws(
    () => saveDecisionContract({
      ...created,
      reversalThresholdResult: "maybe" as never,
    }, memoryStorage()),
    /reversal threshold result is invalid/,
  );
  assert.throws(
    () => saveDecisionContract({
      ...created,
      stopConditionResult: "stopped" as never,
    }, memoryStorage()),
    /stop condition result is invalid/,
  );
  assert.throws(
    () => saveDecisionContract({
      ...created,
      lessonThemes: ["invented_theme" as never],
    }, memoryStorage()),
    /lesson themes are invalid/,
  );
});

test("requires a structured theme whenever a lesson is recorded", () => {
  const created = createDecisionContract({ ...base, source: "ayo_session" });
  assert.throws(
    () => saveDecisionContract({
      ...created,
      lessonLearned: "Validate willingness to pay sooner.",
      lessonThemes: [],
    }, memoryStorage()),
    /at least one lesson theme/,
  );
});
