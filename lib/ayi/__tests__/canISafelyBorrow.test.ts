import assert from "node:assert/strict";
import { test } from "node:test";

import { canISafelyBorrow } from "@/lib/ayi/canISafelyBorrow";
import type { AyiValueSource, SourcedNumber } from "@/lib/ayi/types";

const value = (amount: number, source: AyiValueSource = "user"): SourcedNumber => ({
  value: amount,
  source,
});

test("accepts a manageable payment with a shorter loan than asset life", () => {
  const output = canISafelyBorrow({
    slowWeekIncome: value(1_000),
    monthlyPayment: value(1_000),
    assetLifeYears: value(10, "estimated"),
    loanYears: value(5),
  });

  assert.equal(output.mood, "happy");
  assert.deepEqual(output.result, {
    weeklyPayment: 230.95,
    safeWeeklyPayment: 500,
    paymentOk: true,
    tenorOk: true,
  });
});

test("warns when the payment consumes more than half a slow week", () => {
  const output = canISafelyBorrow({
    slowWeekIncome: value(500),
    monthlyPayment: value(1_500),
    assetLifeYears: value(10, "estimated"),
    loanYears: value(5),
  });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.paymentOk, false);
  assert.equal(output.result.tenorOk, true);
  assert.match(output.message, /more than half/i);
});

test("accepts payment and loan-length values exactly on both limits", () => {
  const output = canISafelyBorrow({
    slowWeekIncome: value(1_000),
    monthlyPayment: value(2_165),
    assetLifeYears: value(5, "estimated"),
    loanYears: value(5),
  });

  assert.equal(output.mood, "happy");
  assert.equal(output.result.weeklyPayment, 500);
  assert.equal(output.result.safeWeeklyPayment, 500);
  assert.equal(output.result.paymentOk, true);
  assert.equal(output.result.tenorOk, true);
});

test("rejects a zero-year loan as unrealistic", () => {
  assert.throws(
    () =>
      canISafelyBorrow({
        slowWeekIncome: value(1_000),
        monthlyPayment: value(200),
        assetLifeYears: value(5),
        loanYears: value(0),
      }),
    /Loan length needs to be more than zero/,
  );
});
