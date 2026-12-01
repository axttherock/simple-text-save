// Checks the enrollment model against the figures in the original AYAM workbook,
// and that edge cases return "unavailable" (NaN / null) instead of an invented number.
import { test } from "node:test";
import assert from "node:assert/strict";
import { capacity, runModel, sensitivity, standIn } from "./enrollment-model.ts";

const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test("stand-in inputs reproduce the workbook", () => {
  const m = runModel(standIn);
  close(m.renew.perHour, 21.9642857142857);
  close(m.acquire.perHour, 9.16666666666667);
  close(m.flipSaveRate, 0.073208722741433);
  close(m.renew.roi, 1.73214285714286);
  close(m.acquire.roi, 1.12790697674419);
  close(m.acquire.paybackLine, 152.5);
  assert.equal(m.call, "RETAIN FIRST");
});

test("capacity before the deadline matches the workbook", () => {
  const c = capacity();
  close(c.mustDo, 330);
  close(c.available, 314.285714285714);
});

test("sensitivity ranks the save rate first and marks four inputs that can flip", () => {
  const s = sensitivity();
  assert.equal(s[0].key, "saveRate");
  close(s[0].swing, 46.5302206587784);
  assert.equal(s.filter((r) => r.flips).length, 4);
});

test("a low save rate flips the call", () => {
  assert.equal(runModel({ ...standIn, saveRate: 0.05 }).call, "WIN NEW FIRST");
});

test("zero minutes per call does not divide by zero", () => {
  const m = runModel({ ...standIn, minutesPerCall: 0, saveRate: 0 });
  assert.ok(Number.isNaN(m.renew.perHour));
  assert.equal(m.call, null);
});

test("zero lead conversion gives zero hours and no invented rate", () => {
  const m = runModel({ ...standIn, leadConversion: 0 });
  assert.equal(m.acquire.perHour, 0);
  assert.ok(Number.isFinite(m.flipSaveRate));
});
