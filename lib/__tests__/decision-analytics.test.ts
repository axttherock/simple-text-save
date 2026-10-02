import assert from "node:assert/strict";
import { test } from "node:test";

import { POST } from "@/app/api/decision-analytics/route";
import {
  DECISION_EVENTS,
  isDecisionLifecycleEvent,
} from "@/lib/analytics/decision-events";

function request(body: string): Request {
  return new Request("https://ayam-strategies.vercel.app/api/decision-analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

test("recognizes every allowlisted decision event and nothing else", () => {
  for (const event of DECISION_EVENTS) assert.equal(isDecisionLifecycleEvent(event), true);
  for (const value of ["contract_deleted", "TIMELINE_OPENED", "", null, 1, {}]) {
    assert.equal(isDecisionLifecycleEvent(value), false);
  }
});

test("accepts an exact allowlisted payload and logs only its event", async () => {
  const messages: string[] = [];
  const originalInfo = console.info;
  console.info = (...values: unknown[]) => messages.push(values.join(" "));
  try {
    const response = await POST(request(JSON.stringify({ event: "timeline_opened" })));
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  } finally {
    console.info = originalInfo;
  }

  assert.deepEqual(messages, [
    JSON.stringify({ type: "decision_lifecycle", event: "timeline_opened" }),
  ]);
});

test("rejects unknown events, malformed JSON, arrays, and extra identifying fields", async () => {
  const cases = [
    JSON.stringify({ event: "contract_deleted" }),
    "not-json",
    JSON.stringify(["timeline_opened"]),
    JSON.stringify({ event: "timeline_opened", contractId: "private-record-id" }),
    JSON.stringify({ event: "review_saved", outcome: "Revenue fell" }),
  ];

  for (const body of cases) {
    const response = await POST(request(body));
    assert.equal(response.status, 400, `expected payload to be rejected: ${body}`);
  }
});

test("rejects an oversized body before parsing it", async () => {
  const response = await POST(request(`{"event":"timeline_opened","padding":"${"x".repeat(300)}"}`));
  assert.equal(response.status, 413);
});
