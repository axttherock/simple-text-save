import assert from "node:assert/strict";
import { test } from "node:test";

import { buildDecisionReviewIcs } from "@/lib/decision-reminder";

test("builds a generic all-day review reminder without decision content", () => {
  const ics = buildDecisionReviewIcs(
    { id: "contract-123", reviewDate: "2026-10-28" },
    new Date("2026-10-02T07:08:09.000Z"),
  );

  assert.match(ics, /DTSTAMP:20261002T070809Z\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20261028\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20261029\r\n/);
  assert.match(ics, /SUMMARY:Review an AYAM decision\r\n/);
  assert.match(
    ics.replace(/\r\n /g, ""),
    /DESCRIPTION:Review the expected outcome and record what actually happened\. Open https:\/\/ayam-strategies\.vercel\.app\/decisions/,
  );
  assert.match(ics, /BEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY/);
  assert.doesNotMatch(ics, /recommendedAction|strongestEvidence|actualOutcome|lessonLearned/);
  assert.equal(ics.endsWith("END:VCALENDAR\r\n"), true);
});

test("uses an exclusive next-day end date across a year boundary", () => {
  const ics = buildDecisionReviewIcs(
    { id: "year-end", reviewDate: "2026-12-31" },
    new Date("2026-10-02T00:00:00.000Z"),
  );

  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270101\r\n/);
});

test("sanitizes and bounds the UID and folds every physical line safely", () => {
  const unsafeId = `${"private-decision-".repeat(12)}\r\nSUMMARY:Injected`;
  const ics = buildDecisionReviewIcs(
    { id: unsafeId, reviewDate: "2026-11-05" },
    new Date("2026-10-02T00:00:00.000Z"),
  );
  const unfolded = ics.replace(/\r\n /g, "");

  assert.doesNotMatch(unfolded, /\r\nSUMMARY:Injected/);
  assert.match(unfolded, /UID:[a-zA-Z0-9._-]{1,80}@ayam-strategies\.vercel\.app\r\n/);
  assert.equal(ics.replaceAll("\r\n", "").includes("\n"), false);
  for (const line of ics.split("\r\n")) {
    assert.ok(Buffer.byteLength(line, "utf8") <= 75, `ICS line exceeds 75 octets: ${line}`);
  }
});

test("rejects a review date that is not in ISO date form", () => {
  assert.throws(
    () => buildDecisionReviewIcs({ id: "contract-123", reviewDate: "28/10/2026" }),
    /YYYY-MM-DD/,
  );
});
