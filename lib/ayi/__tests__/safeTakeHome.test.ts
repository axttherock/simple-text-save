import assert from "node:assert/strict";
import { test } from "node:test";

import { safeTakeHome } from "@/lib/ayi/safeTakeHome";
import type { AyiValueSource, SourcedNumber } from "@/lib/ayi/types";

const value = (amount: number, source: AyiValueSource = "user"): SourcedNumber => ({
  value: amount,
  source,
});

test("calculates a positive take-home amount after the default tax reserve", () => {
  const output = safeTakeHome({
    cashOnHand: value(10_000),
    billsOwed: value(2_000, "itemized"),
    nextMonthStock: value(2_000, "itemized"),
    loanPayment: value(1_000),
  });

  assert.equal(output.mood, "happy");
  assert.deepEqual(output.result, {
    beforeTax: 5_000,
    taxReserve: 1_250,
    safeTakeHome: 3_750,
    taxPercentage: 0.25,
  });
});

test("warns when committed costs leave a negative take-home amount", () => {
  const output = safeTakeHome({
    cashOnHand: value(1_000),
    billsOwed: value(2_000, "itemized"),
    nextMonthStock: value(0),
    loanPayment: value(0),
  });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.beforeTax, -1_000);
  assert.equal(output.result.taxReserve, -250);
  assert.equal(output.result.safeTakeHome, -750);
});

test("treats exactly zero available cash as borderline", () => {
  const output = safeTakeHome({
    cashOnHand: value(1_000),
    billsOwed: value(1_000, "itemized"),
    nextMonthStock: value(0),
    loanPayment: value(0),
    taxPercentage: value(25, "estimated"),
  });

  assert.equal(output.mood, "thinking");
  assert.deepEqual(output.result, {
    beforeTax: 0,
    taxReserve: 0,
    safeTakeHome: 0,
    taxPercentage: 0.25,
  });
});

test("rejects negative cash instead of treating it as ordinary take-home money", () => {
  assert.throws(
    () =>
      safeTakeHome({
        cashOnHand: value(-1),
        billsOwed: value(0),
        nextMonthStock: value(0),
        loanPayment: value(0),
      }),
    /Cash on hand cannot be below zero/,
  );
});
