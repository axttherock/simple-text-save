import { test } from "node:test";
import assert from "node:assert/strict";
import { expansion, hiring, payback, pricing, ramp, runway, runwayMonths } from "./calculators.ts";

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test("payback: simple case and never-pays case", () => {
  assert.deepEqual(payback(100, () => 25), { month: 4, cashNeeded: 100 });
  assert.deepEqual(payback(0, () => -1, 12), { month: null, cashNeeded: 12 });
  assert.deepEqual(payback(0, () => 0, 12), { month: 1, cashNeeded: 0 });
});

test("ramp: linear, and zero ramp means full productivity", () => {
  close(ramp(1, 4), 0.25);
  close(ramp(8, 4), 1);
  close(ramp(1, 0), 1);
});

test("hiring: monthly cost, need and payback", () => {
  const h = hiring({ annualSalary: 60000, onCostPct: 20, hiringCost: 6000, rampMonths: 0, monthlyGrossProfit: 9000 });
  close(h.monthlyCost, 6000);
  close(h.netAtFull, 3000);
  assert.equal(h.base.month, 2); // -6000 + 3000 + 3000
  close(h.base.cashNeeded, 6000);
  assert.ok(h.downside.month === null || h.downside.month >= h.base.month!);
});

test("hiring: a hire that never covers its cost has no payback", () => {
  assert.equal(hiring({ annualSalary: 120000, onCostPct: 0, hiringCost: 0, rampMonths: 3, monthlyGrossProfit: 5000 }).base.month, null);
});

test("runway: burn, base and downside", () => {
  const r = runway({ cash: 10000, monthlyRevenue: 5000, monthlyCosts: 7000, monthlyGrowthPct: 0, buffer: 0 });
  close(r.burnNow, 2000);
  assert.equal(r.base, 6); // 10000 - 2000*6 < 0 at month 6
  assert.ok(r.downside !== null && r.downside < 6);
});

test("runway: profitable business has no runway limit; below buffer is zero", () => {
  assert.equal(runwayMonths({ cash: 1000, monthlyRevenue: 9000, monthlyCosts: 8000, monthlyGrowthPct: 0, buffer: 0 }), null);
  assert.equal(runwayMonths({ cash: 1000, monthlyRevenue: 0, monthlyCosts: 0, monthlyGrowthPct: 0, buffer: 5000 }), 0);
});

test("pricing: master-plan formulas", () => {
  const p = pricing({ price: 100, variableCost: 60, monthlyUnits: 1000, priceChangePct: 10, volumeChangePct: -5 });
  close(p.origContribution, 40000);
  close(p.newContribution!, 1000 * 0.95 * 50); // units × retained ratio × (new price − variable cost)
  close(p.maxVolumeLoss!, 1 - 40 / 50); // 20%
  assert.equal(p.volumeNeeded, null);
});

test("pricing: price cut needs more volume; unit loss is unavailable", () => {
  const cut = pricing({ price: 100, variableCost: 60, monthlyUnits: 1000, priceChangePct: -10, volumeChangePct: 0 });
  close(cut.volumeNeeded!, 40 / 30 - 1);
  const bad = pricing({ price: 50, variableCost: 60, monthlyUnits: 1000, priceChangePct: 0, volumeChangePct: 0 });
  assert.equal(bad.newContribution, null);
  assert.equal(bad.maxVolumeLoss, null);
  assert.equal(bad.table.length, 0);
});

test("expansion: revenue needed and payback, cannibalisation lowers profit", () => {
  const e = expansion({ upfront: 50000, monthlyFixed: 10000, monthlyRevenue: 40000, grossMarginPct: 50, rampMonths: 0, cannibalisationPct: 0 });
  close(e.revenueNeeded!, 20000);
  close(e.incrementalProfitAtMaturity, 10000);
  assert.equal(e.base.month, 5);
  const c = expansion({ upfront: 50000, monthlyFixed: 10000, monthlyRevenue: 40000, grossMarginPct: 50, rampMonths: 0, cannibalisationPct: 50 });
  close(c.incrementalProfitAtMaturity, 0);
  const none = expansion({ upfront: 0, monthlyFixed: 1000, monthlyRevenue: 1000, grossMarginPct: 0, rampMonths: 0, cannibalisationPct: 0 });
  assert.equal(none.revenueNeeded, null);
});
