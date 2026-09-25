import assert from "node:assert/strict";
import { test } from "node:test";

import { sellOrKeepPushing } from "@/lib/ayi/sellOrKeepPushing";

test("favors pushing on when the expected proceeds are clearly higher and energy is fresh", () => {
  const output = sellOrKeepPushing({
    monthlyClear: { value: 1_000, source: "user" },
    monthsRealistic: { value: 24, source: "user" },
    saleOffer: { value: 10_000, source: "user" },
    energyLevel: { value: "fresh", source: "user" },
  });

  assert.equal(output.mood, "happy");
  assert.equal(output.result.expectedFromPushingOn, 24_000);
  assert.equal(output.result.decision, "keep-pushing");
});

test("favors the sale and warns when the owner is running on empty", () => {
  const output = sellOrKeepPushing({
    monthlyClear: { value: 500, source: "estimated" },
    monthsRealistic: { value: 6, source: "user" },
    saleOffer: { value: 10_000, source: "user" },
    energyLevel: { value: "running-on-empty", source: "user" },
  });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.expectedFromPushingOn, 3_000);
  assert.equal(output.result.decision, "take-offer");
});

test("marks equal financial outcomes as a close call", () => {
  const output = sellOrKeepPushing({
    monthlyClear: { value: 1_000, source: "user" },
    monthsRealistic: { value: 12, source: "user" },
    saleOffer: { value: 12_000, source: "user" },
    energyLevel: { value: "managing", source: "user" },
  });

  assert.equal(output.mood, "thinking");
  assert.equal(output.result.difference, 0);
  assert.equal(output.result.decision, "close-call");
});

test("rejects negative monthly proceeds as an invalid input", () => {
  assert.throws(
    () =>
      sellOrKeepPushing({
        monthlyClear: { value: -1, source: "user" },
        monthsRealistic: { value: 12, source: "user" },
        saleOffer: { value: 10_000, source: "user" },
        energyLevel: { value: "fresh", source: "user" },
      }),
    /Monthly amount cleared cannot be below zero/,
  );
});
