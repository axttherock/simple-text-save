import assert from "node:assert/strict";
import { test } from "node:test";

import { calculateFocusFinder, type FocusLine } from "@/lib/ayi/focusFinder";

const line = (id: string, revenue: number): FocusLine => ({ id, name: id, revenue });

test("returns no result until at least one positive revenue is entered", () => {
  assert.equal(calculateFocusFinder([line("A", 0), line("B", Number.NaN)]), null);
});

test("sorts revenue lines and identifies the smallest group reaching eighty percent", () => {
  const result = calculateFocusFinder([
    line("Small", 10),
    line("Largest", 70),
    line("Second", 20),
  ]);

  assert.ok(result);
  assert.deepEqual(result.rows.map((row) => row.id), ["Largest", "Second", "Small"]);
  assert.equal(result.topSliceCount, 2);
  assert.equal(result.topSliceShare, 0.9);
  assert.deepEqual(result.rows.map((row) => row.inTopSlice), [true, true, false]);
  assert.equal(result.isConcentrated, true);
});

test("describes a broadly even revenue mix as not concentrated", () => {
  const result = calculateFocusFinder([
    line("A", 25),
    line("B", 25),
    line("C", 25),
    line("D", 25),
  ]);

  assert.ok(result);
  assert.equal(result.topSliceCount, 4);
  assert.equal(result.isConcentrated, false);
});
