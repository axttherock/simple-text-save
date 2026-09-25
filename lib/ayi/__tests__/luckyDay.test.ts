import assert from "node:assert/strict";
import { test } from "node:test";

import { luckyDay } from "@/lib/ayi/luckyDay";

test("treats a best day at 1.3x normal as steady", () => {
  const output = luckyDay({
    bestDay: { value: 130, source: "user" },
    normalDay: { value: 100, source: "user" },
  });

  assert.equal(output.mood, "happy");
  assert.equal(output.result.luckyMultiple, 1.3);
});

test("flags a best day well above normal as a likely one-off", () => {
  const output = luckyDay({
    bestDay: { value: 200, source: "user" },
    normalDay: { value: 100, source: "estimated" },
  });

  assert.equal(output.mood, "thinking");
  assert.equal(output.result.luckyMultiple, 2);
  assert.match(output.message, /one-off/i);
});

test("keeps the exact 1.5x boundary in the middle band", () => {
  const output = luckyDay({
    bestDay: { value: 150, source: "user" },
    normalDay: { value: 100, source: "user" },
  });

  assert.equal(output.mood, "thinking");
  assert.equal(output.result.luckyMultiple, 1.5);
  assert.doesNotMatch(output.message, /one-off/i);
});

test("rejects a zero normal day instead of dividing by zero", () => {
  assert.throws(
    () =>
      luckyDay({
        bestDay: { value: 100, source: "user" },
        normalDay: { value: 0, source: "user" },
      }),
    /Normal day needs to be more than zero/,
  );
});
