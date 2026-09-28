import assert from "node:assert/strict";
import { test } from "node:test";

import { calculateValuation } from "@/lib/ayi/valuationEstimator";

test("uses sourced EBITDA multiples when EBITDA is at least five percent of revenue", () => {
  const result = calculateValuation({
    sector: "professional_services",
    annualRevenue: 250_000,
    annualEbitda: 60_000,
    yearsInOperation: 4,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high, method: result.method },
    { low: 598_800, mid: 641_400, high: 684_600, method: "ebitda" },
  );
  assert.equal(result.operatingHistoryNote, null);
});

test("uses revenue multiples for a low-profit business", () => {
  const result = calculateValuation({
    sector: "retail_ecommerce",
    annualRevenue: 100_000,
    annualEbitda: 1_000,
    yearsInOperation: 3,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high, method: result.method },
    { low: 125_000, mid: 134_000, high: 142_000, method: "revenue" },
  );
});

test("applies the disclosed fifteen-percent adjustment under two years", () => {
  const result = calculateValuation({
    sector: "food_beverage",
    annualRevenue: 100_000,
    annualEbitda: 0,
    yearsInOperation: 1,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high },
    { low: 162_350, mid: 173_400, high: 185_300 },
  );
  assert.match(result.operatingHistoryNote ?? "", /Reduced by 15%/);
});

test("rejects invalid financial inputs", () => {
  assert.throws(
    () =>
      calculateValuation({
        sector: "software_saas",
        annualRevenue: 0,
        annualEbitda: 0,
        yearsInOperation: 2,
      }),
    /more than zero/,
  );
});
