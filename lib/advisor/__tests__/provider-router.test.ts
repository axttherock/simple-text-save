import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ayoResponseHeaders,
  configuredProviders,
  routeStructuredProvider,
  type AyoProvider,
  type ProviderRequestOptions,
} from "@/lib/advisor/provider-router";

const providerOptions: ProviderRequestOptions = {
  instructions: "Return a test object.",
  maxOutputTokens: 100,
  schema: {
    type: "object",
    properties: { answer: { type: "string" } },
    required: ["answer"],
  },
  schemaName: "test_answer",
};

const providers: AyoProvider[] = configuredProviders({
  OPENAI_API_KEY: "openai-secret",
  GROQ_API_KEY: "groq-secret",
});

const quietLogger = {
  info() {},
  warn() {},
};

function validAnswer(value: unknown): value is { answer: string } {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as { answer?: unknown }).answer === "string",
  );
}

function outputResponse(value: unknown): Response {
  return Response.json({
    output: [
      {
        content: [{ type: "output_text", text: JSON.stringify(value) }],
      },
    ],
    usage: { input_tokens: 5, output_tokens: 3, total_tokens: 8 },
  });
}

async function routeWith(fetchImpl: typeof fetch) {
  return routeStructuredProvider({
    providers,
    input: "private prompt",
    options: providerOptions,
    validate: validAnswer,
    requestId: "request-test",
    fetchImpl,
    logger: quietLogger,
  });
}

test("uses OpenAI then Groq by default and honours a reversed configured priority", () => {
  assert.deepEqual(providers.map((provider) => provider.name), ["openai", "groq"]);

  const reversed = configuredProviders({
    AYO_PROVIDER_ORDER: "groq, openai",
    OPENAI_API_KEY: "openai-secret",
    GROQ_API_KEY: "groq-secret",
  });
  assert.deepEqual(reversed.map((provider) => provider.name), ["groq", "openai"]);

  const typoSafe = configuredProviders({
    AYO_PROVIDER_ORDER: "unknown, groq",
    OPENAI_API_KEY: "openai-secret",
    GROQ_API_KEY: "groq-secret",
  });
  assert.deepEqual(typoSafe.map((provider) => provider.name), ["groq", "openai"]);
});

test("falls back for transient, authentication, and missing-endpoint HTTP failures", async () => {
  for (const status of [401, 403, 404, 408, 429, 500, 503]) {
    let calls = 0;
    const result = await routeWith(async () => {
      calls += 1;
      return calls === 1
        ? Response.json({ error: { code: "upstream_failure" } }, { status })
        : outputResponse({ answer: `recovered-${status}` });
    });

    assert.equal(result.ok, true, `expected fallback success for ${status}`);
    assert.equal(calls, 2, `expected two provider calls for ${status}`);
    if (result.ok) {
      assert.equal(result.provider.name, "groq");
      assert.equal(result.usedFallback, true);
      assert.equal(result.value.answer, `recovered-${status}`);
    }
  }
});

test("falls back on network and timeout exceptions", async () => {
  for (const thrown of [
    new TypeError("network unavailable"),
    new DOMException("timed out", "TimeoutError"),
  ]) {
    let calls = 0;
    const result = await routeWith(async () => {
      calls += 1;
      if (calls === 1) throw thrown;
      return outputResponse({ answer: "fallback" });
    });

    assert.equal(result.ok, true);
    assert.equal(calls, 2);
    if (result.ok) assert.equal(result.provider.name, "groq");
  }
});

test("applies an independent timeout signal to every provider attempt", async () => {
  const signals: AbortSignal[] = [];
  let calls = 0;
  const result = await routeStructuredProvider({
    providers,
    input: "private prompt",
    options: providerOptions,
    validate: validAnswer,
    requestId: "request-timeout",
    timeoutMs: 50,
    fetchImpl: async (_url, init) => {
      calls += 1;
      signals.push(init!.signal as AbortSignal);
      if (calls === 1) throw new DOMException("timed out", "TimeoutError");
      return outputResponse({ answer: "recovered" });
    },
    logger: quietLogger,
  });

  assert.equal(result.ok, true);
  assert.equal(calls, 2);
  assert.equal(signals.length, 2);
  assert.notEqual(signals[0], signals[1]);
});

test("falls back for empty, malformed, and schema-invalid successful responses", async () => {
  const badResponses = [
    () => Response.json({ output: [] }),
    () => new Response("not json", { status: 200, headers: { "Content-Type": "application/json" } }),
    () => Response.json({ output: [{ content: [{ type: "output_text", text: "{" }] }] }),
    () => outputResponse({ wrong: "shape" }),
  ];

  for (const badResponse of badResponses) {
    let calls = 0;
    const result = await routeWith(async () => {
      calls += 1;
      return calls === 1 ? badResponse() : outputResponse({ answer: "valid fallback" });
    });

    assert.equal(result.ok, true);
    assert.equal(calls, 2);
    if (result.ok) assert.equal(result.value.answer, "valid fallback");
  }
});

test("falls back when a provider reports structured-output validation failure", async () => {
  let calls = 0;
  const result = await routeWith(async () => {
    calls += 1;
    return calls === 1
      ? Response.json({ error: { code: "json_validate_failed" } }, { status: 400 })
      : outputResponse({ answer: "valid fallback" });
  });

  assert.equal(result.ok, true);
  assert.equal(calls, 2);
});

test("does not cascade an ordinary provider request-validation 4xx", async () => {
  let calls = 0;
  const result = await routeWith(async () => {
    calls += 1;
    return Response.json({ error: { code: "invalid_request" } }, { status: 400 });
  });

  assert.equal(result.ok, false);
  assert.equal(calls, 1);
  if (!result.ok) {
    assert.equal(result.failure.kind, "client_error");
    assert.equal(result.attempts, 1);
    assert.equal(result.usedFallback, false);
  }
});

test("keeps prompts, instructions, and provider keys out of structured logs", async () => {
  const entries: Array<Record<string, unknown>> = [];
  let calls = 0;
  const result = await routeStructuredProvider({
    providers,
    input: "PRIVATE-CUSTOMER-PROMPT",
    options: { ...providerOptions, instructions: "PRIVATE-SYSTEM-INSTRUCTIONS" },
    validate: validAnswer,
    requestId: "request-safe-log",
    fetchImpl: async () => {
      calls += 1;
      return calls === 1
        ? Response.json({ error: { code: "temporary" } }, { status: 503 })
        : outputResponse({ answer: "safe" });
    },
    logger: {
      info: (_message, metadata) => entries.push(metadata),
      warn: (_message, metadata) => entries.push(metadata),
    },
  });

  assert.equal(result.ok, true);
  const serialized = JSON.stringify(entries);
  assert.doesNotMatch(serialized, /PRIVATE-CUSTOMER-PROMPT/);
  assert.doesNotMatch(serialized, /PRIVATE-SYSTEM-INSTRUCTIONS/);
  assert.doesNotMatch(serialized, /openai-secret|groq-secret/);
  assert.match(serialized, /request-safe-log/);
});

test("sends provider-specific structured-output flags without changing input", async () => {
  const bodies: Array<Record<string, unknown>> = [];
  let calls = 0;
  const result = await routeWith(async (_url, init) => {
    calls += 1;
    bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return calls === 1
      ? Response.json({ error: { code: "temporary" } }, { status: 503 })
      : outputResponse({ answer: "safe" });
  });

  assert.equal(result.ok, true);
  assert.equal(bodies[0].input, "private prompt");
  assert.equal(bodies[0].store, false);
  assert.equal("store" in bodies[1], false);

  const openAiFormat = ((bodies[0].text as { format: Record<string, unknown> }).format);
  const groqFormat = ((bodies[1].text as { format: Record<string, unknown> }).format);
  assert.equal(openAiFormat.strict, true);
  assert.equal(groqFormat.strict, false);
});

test("adds no-store and request tracing headers without exposing credentials", () => {
  const headers = ayoResponseHeaders(
    { "X-RateLimit-Remaining": "8" },
    "request-headers",
    { provider: providers[1], usedFallback: true },
  );

  assert.deepEqual(headers, {
    "X-RateLimit-Remaining": "8",
    "Cache-Control": "no-store",
    "X-Ayo-Request-Id": "request-headers",
    "X-Ayo-Provider": "groq",
    "X-Ayo-Failover": "true",
  });
  assert.doesNotMatch(JSON.stringify(headers), /openai-secret|groq-secret/);
});
