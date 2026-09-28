import assert from "node:assert/strict";
import { test } from "node:test";

import { requestAyoAdvice } from "@/lib/advisor/client";

const advice = { reply: "Test the smallest reversible step.", assumptions: [] };
const request = { messages: [{ role: "user" as const, content: "Should I hire?" }] };

test("retries one transient Ayo failure and returns the second result", async () => {
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return calls === 1
      ? Response.json({ error: "Temporary upstream failure" }, { status: 503 })
      : Response.json(advice);
  };

  const result = await requestAyoAdvice(request, { fetchImpl, retryDelayMs: 0 });
  assert.equal(calls, 2);
  assert.equal(result.reply, advice.reply);
});

test("shows a clear retained-input error after two failed attempts", async () => {
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return Response.json({ error: "Provider unavailable" }, { status: 503 });
  };

  await assert.rejects(
    requestAyoAdvice(request, { fetchImpl, retryDelayMs: 0 }),
    /tried twice; your answers are still on this page/i,
  );
  assert.equal(calls, 2);
});

test("does not retry a client validation error", async () => {
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return Response.json({ error: "Invalid request" }, { status: 400 });
  };

  await assert.rejects(
    requestAyoAdvice(request, { fetchImpl, retryDelayMs: 0 }),
    /Invalid request/,
  );
  assert.equal(calls, 1);
});
