import assert from "node:assert/strict";
import { test } from "node:test";

import { eggsInOneBasket, type IncomeSource } from "@/lib/ayi/eggsInOneBasket";

const source = (label: string, days: number, provenance: "user" | "estimated" = "user"): IncomeSource => ({
  label,
  daysPerWeek: { value: days, source: provenance },
});

test("recognizes three evenly spread income sources", () => {
  const output = eggsInOneBasket({
    sources: [source("Market", 2), source("Office", 2), source("Events", 2)],
  });

  assert.equal(output.mood, "happy");
  assert.equal(output.result.totalDays, 6);
  assert.equal(output.result.largestShare, 0.3333);
});

test("warns when one income source exceeds seventy percent", () => {
  const output = eggsInOneBasket({
    sources: [source("Main market", 6), source("Events", 1, "estimated")],
  });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.largestSource, "Main market");
  assert.equal(output.result.largestShare, 0.8571);
  assert.match(output.message, /86%/);
});

test("treats exactly seventy percent as borderline rather than concentrated", () => {
  const output = eggsInOneBasket({
    sources: [source("Main market", 7), source("Events", 3)],
  });

  assert.equal(output.mood, "thinking");
  assert.equal(output.result.largestShare, 0.7);
});

test("rejects a zero-day total instead of dividing by zero", () => {
  assert.throws(
    () => eggsInOneBasket({ sources: [source("Main market", 0)] }),
    /At least one income source needs more than zero days/,
  );
});
