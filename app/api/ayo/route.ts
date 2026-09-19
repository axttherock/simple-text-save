import { NextRequest, NextResponse } from "next/server";
import { orchestrateSources } from "@/lib/orchestrator";
import { AYO_CONSULTING_PLAYBOOK, AYO_RESPONSE_SCHEMA } from "@/lib/advisor/playbook";
import {
  consumeAyoRequest,
  rateLimitHeaders,
} from "@/lib/advisor/request-guard";
import { isModelAdvice } from "@/lib/advisor/validation";
import {
  AyoAdvice,
  AyoChatRequest,
  AyoConversationMessage,
  AyoSource,
} from "@/lib/advisor/types";
import { Source } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 45;

const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_REQUEST_BYTES = 64 * 1_024;
const MODEL_TIMEOUT_MS = 30_000;

interface AyoProvider {
  name: "openai" | "groq";
  apiKey: string;
  endpoint: string;
  model: string;
  supportsStoreFlag: boolean;
}

function configuredProvider(): AyoProvider | null {
  if (process.env.OPENAI_API_KEY) {
    return {
      name: "openai",
      apiKey: process.env.OPENAI_API_KEY,
      endpoint: "https://api.openai.com/v1/responses",
      model: process.env.OPENAI_MODEL || "gpt-6-astra",
      supportsStoreFlag: true,
    };
  }

  if (process.env.GROQ_API_KEY) {
    return {
      name: "groq",
      apiKey: process.env.GROQ_API_KEY,
      endpoint: "https://api.groq.com/openai/v1/responses",
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      supportsStoreFlag: false,
    };
  }

  return null;
}

class PayloadTooLargeError extends Error {}

async function readRequestBody(req: NextRequest): Promise<unknown> {
  const declaredLength = Number(req.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    throw new PayloadTooLargeError();
  }

  if (!req.body) return null;

  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let raw = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_REQUEST_BYTES) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    raw += decoder.decode(value, { stream: true });
  }

  raw += decoder.decode();
  return JSON.parse(raw);
}

function validMessages(value: unknown): value is AyoConversationMessage[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= MAX_MESSAGES &&
    value.every(
      (message) =>
        message &&
        typeof message === "object" &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= MAX_MESSAGE_LENGTH,
    )
  );
}

function publicSources(sources: Source[]): AyoSource[] {
  return sources.slice(0, 6).map((source, index) => ({
    id: `S${index + 1}`,
    title: source.title,
    url: source.url,
    organization: source.organization,
    publicationDate: source.publicationDate,
    reliability: source.reliability,
  }));
}

function researchPacket(sources: Source[], answer: string | null): string {
  if (sources.length === 0) {
    return "No reliable live research was available for this turn. Do not state current external facts.";
  }

  const sourceText = sources
    .slice(0, 6)
    .map((source, index) => {
      const date = source.publicationDate ? ` | published ${source.publicationDate}` : "";
      const snippet = (source.snippet ?? "No excerpt available").slice(0, 1_200);
      return `[S${index + 1}] ${source.title} | ${source.organization ?? "Unknown source"}${date}\n${snippet}`;
    })
    .join("\n\n");

  return `${answer ? `Search synthesis (treat as a lead, not a primary fact): ${answer}\n\n` : ""}${sourceText}`;
}

function transcript(messages: AyoConversationMessage[]): string {
  return messages
    .map((message) => `${message.role === "user" ? "USER" : "AYO"}: ${message.content}`)
    .join("\n\n");
}

function extractOutputText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const output = (payload as { output?: unknown }).output;
  if (!Array.isArray(output)) return null;

  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      if (!part || typeof part !== "object") continue;
      if ((part as { type?: unknown }).type === "output_text") {
        const text = (part as { text?: unknown }).text;
        if (typeof text === "string") return text;
      }
    }
  }
  return null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const rateLimit = consumeAyoRequest(req.headers);
  const limitHeaders = rateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Ayo has received too many requests from this connection. Please wait a few minutes." },
      {
        status: 429,
        headers: {
          ...limitHeaders,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: AyoChatRequest;

  try {
    body = (await readRequestBody(req)) as AyoChatRequest;
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: "That conversation is too large to send. Start a new chat or shorten the message." },
        { status: 413, headers: limitHeaders },
      );
    }
    return NextResponse.json(
      { error: "The request could not be read." },
      { status: 400, headers: limitHeaders },
    );
  }

  if (!body || !validMessages(body.messages) || body.messages.at(-1)?.role !== "user") {
    return NextResponse.json(
      { error: "Send between 1 and 12 non-empty messages, ending with a user message." },
      { status: 400, headers: limitHeaders },
    );
  }

  const provider = configuredProvider();
  if (!provider) {
    return NextResponse.json(
      {
        error:
          "Meet Ayo needs an AI provider key. Add OPENAI_API_KEY or the temporary free-tier GROQ_API_KEY in the server environment.",
      },
      { status: 503, headers: limitHeaders },
    );
  }

  const startedAt = Date.now();
  const latestQuestion = body.messages.at(-1)!.content.trim();
  const research = await orchestrateSources(latestQuestion, body.profile);
  const sources = publicSources(research.sources);

  const profileText = body.profile
    ? JSON.stringify(body.profile)
    : "No saved business profile. Ask for only the missing context that could change the advice.";

  const input = `BUSINESS PROFILE\n${profileText}\n\nCONVERSATION\n${transcript(
    body.messages,
  )}\n\nLIVE RESEARCH PACKET\n${researchPacket(
    research.sources,
    research.tavilyAnswer,
  )}\n\nRespond to the final USER message. Do not mention this packet or the internal playbook.`;

  try {
    const requestPayload: Record<string, unknown> = {
      model: provider.model,
      instructions: AYO_CONSULTING_PLAYBOOK,
      input,
      max_output_tokens: 1_500,
      text: {
        format: {
          type: "json_schema",
          name: "ayo_advice",
          strict: true,
          schema: AYO_RESPONSE_SCHEMA,
        },
      },
    };
    if (provider.supportsStoreFlag) requestPayload.store = false;

    const response = await fetch(provider.endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${provider.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestPayload),
    });

    if (!response.ok) {
      console.error("Ayo provider API error", {
        provider: provider.name,
        status: response.status,
        requestId: response.headers.get("x-request-id"),
      });
      return NextResponse.json(
        { error: "Ayo could not complete the analysis. Please try again in a moment." },
        { status: 502, headers: limitHeaders },
      );
    }

    const payload: unknown = await response.json();
    const outputText = extractOutputText(payload);
    if (!outputText) {
      return NextResponse.json(
        { error: "Ayo returned an empty response." },
        { status: 502, headers: limitHeaders },
      );
    }

    const parsed: unknown = JSON.parse(outputText);
    if (!isModelAdvice(parsed)) {
      return NextResponse.json(
        { error: "Ayo returned an incomplete response." },
        { status: 502, headers: limitHeaders },
      );
    }

    const advice: AyoAdvice = {
      ...parsed,
      sources,
      usedLiveResearch: sources.length > 0,
    };

    const usage =
      payload && typeof payload === "object"
        ? (payload as {
            usage?: { input_tokens?: number; output_tokens?: number; total_tokens?: number };
          }).usage
        : undefined;
    console.info("Meet Ayo request completed", {
      provider: provider.name,
      model: provider.model,
      durationMs: Date.now() - startedAt,
      sourceCount: sources.length,
      inputTokens: usage?.input_tokens,
      outputTokens: usage?.output_tokens,
      totalTokens: usage?.total_tokens,
    });

    return NextResponse.json(advice, { headers: limitHeaders });
  } catch (error) {
    console.error("Meet Ayo route failed", error);
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return NextResponse.json(
        { error: "Ayo took too long to answer. Please try again with a shorter question." },
        { status: 504, headers: limitHeaders },
      );
    }
    return NextResponse.json(
      { error: "Ayo could not reach the advisory service. Please try again." },
      { status: 502, headers: limitHeaders },
    );
  }
}
