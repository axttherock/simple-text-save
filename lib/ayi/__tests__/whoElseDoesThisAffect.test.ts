import assert from "node:assert/strict";
import { test } from "node:test";

import {
  whoElseDoesThisAffect,
  type AffectedGroup,
} from "@/lib/ayi/whoElseDoesThisAffect";

const groups = (states: boolean[]): AffectedGroup[] =>
  states.map((checked, index) => ({
    id: `group-${index + 1}`,
    label: `Group ${index + 1}`,
    checked,
    source: "user",
  }));

test("all boxes checked leaves no unchecked groups to surface", () => {
  const output = whoElseDoesThisAffect({ groups: groups([true, true, true]) });

  assert.equal(output.mood, "happy");
  assert.equal(output.result.checkedCount, 3);
  assert.deepEqual(output.result.unchecked, []);
});

test("no boxes checked surfaces every group", () => {
  const inputGroups = groups([false, false, false]);
  const output = whoElseDoesThisAffect({ groups: inputGroups });

  assert.equal(output.mood, "worried");
  assert.equal(output.result.checkedCount, 0);
  assert.deepEqual(output.result.unchecked, inputGroups);
  assert.match(output.message, /Group 1, Group 2, Group 3/);
});

test("a mixed checklist separates considered and overlooked groups", () => {
  const output = whoElseDoesThisAffect({ groups: groups([true, false, true]) });

  assert.equal(output.mood, "thinking");
  assert.deepEqual(
    output.result.checked.map((group) => group.label),
    ["Group 1", "Group 3"],
  );
  assert.deepEqual(
    output.result.unchecked.map((group) => group.label),
    ["Group 2"],
  );
});

test("rejects an empty checklist rather than implying nobody is affected", () => {
  assert.throws(
    () => whoElseDoesThisAffect({ groups: [] }),
    /At least one affected group is required/,
  );
});
