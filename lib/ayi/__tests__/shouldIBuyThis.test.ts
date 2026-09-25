import assert from "node:assert/strict";
import { test } from "node:test";

import { shouldIBuyThis } from "@/lib/ayi/shouldIBuyThis";
import type { AyiValueSource, SourcedNumber } from "@/lib/ayi/types";

const value = (amount: number, source: AyiValueSource = "user"): SourcedNumber => ({
  value: amount,
  source,
});

test("comfortably clears the required return", () => {
  const output = shouldIBuyThis({
    cost: value(10_000),
    dailyExtra: value(100),
    daysPerWeek: value(5),
    riskLevel: "pretty-safe",
  });

  assert.equal(output.mood, "happy");
  assert.deepEqual(output.result, {
    yearlyExtra: 25_000,
    minimumNeeded: 650,
    annualRequiredReturnRate: 0.065,
    surplus: 24_350,
    clearsBar: true,
  });
  assert.match(output.message, /worth it/i);
});

test("falls clearly short of the required return", () => {
  const output = shouldIBuyThis({
    cost: value(10_000),
    dailyExtra: value(1, "estimated"),
    daysPerWeek: value(1),
    riskLevel: "really-risky",
  });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.yearlyExtra, 50);
  assert.equal(output.result.minimumNeeded, 1_550);
  assert.equal(output.result.clearsBar, false);
});

test("treats an exact hurdle-rate match as borderline", () => {
  const output = shouldIBuyThis({
    cost: value(10_000),
    dailyExtra: value(13),
    daysPerWeek: value(1),
    riskLevel: "pretty-safe",
  });

  assert.equal(output.mood, "thinking");
  assert.equal(output.result.yearlyExtra, 650);
  assert.equal(output.result.surplus, 0);
  assert.equal(output.result.clearsBar, true);
});

test("rejects a zero-cost purchase instead of producing a misleading result", () => {
  assert.throws(
    () =>
      shouldIBuyThis({
        cost: value(0),
        dailyExtra: value(50),
        daysPerWeek: value(5),
        riskLevel: "pretty-safe",
      }),
    /Cost needs to be more than zero/,
  );
});
