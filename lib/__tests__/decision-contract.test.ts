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
  const created = createDecisionContract(base, new Date("2026-09-28T10:00:00Z"));
  assert.equal(created.actualOutcome, null);
  assert.equal(created.createdAt, created.updatedAt);
  saveDecisionContract(created, storage, new Date("2026-09-28T11:00:00Z"));
  assert.equal(listDecisionContracts(storage)[0].updatedAt, "2026-09-28T11:00:00.000Z");
});

test("rejects a reversibility score outside 1–10", () => {
  assert.throws(
    () => createDecisionContract({ ...base, reversibilityScore: 11 }),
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
    () => createDecisionContract({ ...base, recommendedAction: "   " }),
    /required fields cannot be empty/,
  );
});
