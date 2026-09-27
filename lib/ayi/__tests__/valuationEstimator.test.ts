import assert from "node:assert/strict";
import { test } from "node:test";

import { calculateValuation } from "@/lib/ayi/valuationEstimator";

test("uses earnings multiples when profit is at least five percent of revenue", () => {
  const result = calculateValuation({
    sector: "professional_services",
    annualRevenue: 250_000,
    annualProfit: 60_000,
    yearsInOperation: 4,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high, method: result.method },
    { low: 150_000, mid: 210_000, high: 300_000, method: "earnings" },
  );
  assert.equal(result.operatingHistoryNote, null);
});

test("uses revenue multiples for a low-profit business", () => {
  const result = calculateValuation({
    sector: "retail_ecommerce",
    annualRevenue: 100_000,
    annualProfit: 1_000,
    yearsInOperation: 3,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high, method: result.method },
    { low: 40_000, mid: 70_000, high: 110_000, method: "revenue" },
  );
});

test("applies the disclosed fifteen-percent adjustment under two years", () => {
  const result = calculateValuation({
    sector: "food_beverage",
    annualRevenue: 100_000,
    annualProfit: 0,
    yearsInOperation: 1,
  });

  assert.deepEqual(
    { low: result.low, mid: result.mid, high: result.high },
    { low: 25_500, mid: 42_500, high: 68_000 },
  );
  assert.match(result.operatingHistoryNote ?? "", /Reduced by 15%/);
});

test("rejects invalid financial inputs", () => {
  assert.throws(
    () =>
      calculateValuation({
        sector: "software_saas",
        annualRevenue: 0,
        annualProfit: 0,
        yearsInOperation: 2,
      }),
    /more than zero/,
  );
});
