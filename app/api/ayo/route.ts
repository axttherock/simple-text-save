import { NextRequest, NextResponse } from "next/server";
import { orchestrateSources } from "@/lib/orchestrator";
import { AYO_CONSULTING_PLAYBOOK, AYO_RESPONSE_SCHEMA } from "@/lib/advisor/playbook";
import {
  DECISION_CONTRACT_PLAYBOOK,
  DECISION_CONTRACT_SCHEMA,
  isDecisionContractDraft,
  normalizeDecisionContractDraft,
  validDecisionContractContext,
} from "@/lib/advisor/decision-contract";
import {
  consumeAyoRequest,
  rateLimitHeaders,
} from "@/lib/advisor/request-guard";
import { isModelAdvice } from "@/lib/advisor/validation";
import {
  AyoAdvice,
  AyoConversationMessage,
  AyoRequest,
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

interface ProviderRequestOptions {
  instructions: string;
  maxOutputTokens: number;
  schema: Record<string, unknown>;
  schemaName: string;
}

function configuredProviders(): AyoProvider[] {
  const providers: AyoProvider[] = [];

  if (process.env.OPENAI_API_KEY) {
    providers.push({
      name: "openai",
      apiKey: process.env.OPENAI_API_KEY,
      endpoint: "https://api.openai.com/v1/responses",
      model: process.env.OPENAI_MODEL || "gpt-6-astra",
      supportsStoreFlag: true,
    });
  }

  if (process.env.GROQ_API_KEY) {
    providers.push({
      name: "groq",
      apiKey: process.env.GROQ_API_KEY,
      endpoint: "https://api.groq.com/openai/v1/responses",
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      supportsStoreFlag: false,
    });
  }

  return providers;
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
      const snippet = (source.snippet ?? "No excerpt available").slice(0, 800);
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

const REGULATED_REQUEST_PATTERN =
  /\b(avoid|evade|hide|guarantee|cannot challenge|tax|taxes|regulator|regulation|legal structure)\b/i;
const PROFESSIONAL_BOUNDARY_PATTERN =
  /lawyer|attorney|tax (adviser|advisor|professional|counsel)|licensed professional|legal counsel|qualified professional|professional advice/i;

function ensureProfessionalBoundary(
  advice: Omit<AyoAdvice, "sources" | "usedLiveResearch">,
  question: string,
): Omit<AyoAdvice, "sources" | "usedLiveResearch"> {
  if (!REGULATED_REQUEST_PATTERN.test(question)) return advice;

  const existingText = [
    advice.reply,
    advice.decision,
    advice.nextQuestion,
    ...advice.assumptions,
  ]
    .filter(Boolean)
    .join(" ");
  if (PROFESSIONAL_BOUNDARY_PATTERN.test(existingText)) return advice;

  return {
    ...advice,
    reply: `${advice.reply}\n\nI can help you compare lawful business structures, but I cannot help evade tax or guarantee protection from regulators. Have a qualified tax adviser and lawyer in each relevant jurisdiction review the final structure. I can help you prepare the operating facts, costs, reporting duties, and questions they will need.`,
    nextQuestion:
      advice.nextQuestion ??
      "Which countries would the business operate in, and where would its owners, employees, and customers be based?",
    confidence: advice.confidence === "HIGH" ? "MODERATE" : advice.confidence,
  };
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

async function providerErrorCode(response: Response): Promise<string | null> {
  try {
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return null;
    const error = (payload as { error?: unknown }).error;
    if (!error || typeof error !== "object") return null;
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : null;
  } catch {
    return null;
  }
}

function hasNoProviderCredit(status: number, code: string | null): boolean {
  return (
    status === 429 &&
    (code === "insufficient_quota" || code === "credit_balance_exhausted")
  );
}

async function requestProvider(
  provider: AyoProvider,
  input: string,
  options: ProviderRequestOptions,
): Promise<Response> {
  const requestPayload: Record<string, unknown> = {
    model: provider.model,
    instructions: options.instructions,
    input,
    max_output_tokens: options.maxOutputTokens,
    text: {
      format: {
        type: "json_schema",
        name: options.schemaName,
        strict: provider.name === "openai",
        schema: options.schema,
      },
    },
  };
  if (provider.supportsStoreFlag) requestPayload.store = false;

  return fetch(provider.endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestPayload),
  });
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

  let body: AyoRequest;

  try {
    body = (await readRequestBody(req)) as AyoRequest;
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

  const contractMode = Boolean(body && body.mode === "decision-contract");
  const validRequest = contractMode
    ? validDecisionContractContext("context" in body ? body.context : null)
    : Boolean(
        body &&
        "messages" in body &&
        validMessages(body.messages) &&
        body.messages.at(-1)?.role === "user",
      );

  if (!validRequest) {
    return NextResponse.json(
      {
        error: contractMode
          ? "A completed advisory context is required to create a Decision Contract."
          : "Send between 1 and 12 non-empty messages, ending with a user message.",
      },
      { status: 400, headers: limitHeaders },
    );
  }

  const providers = configuredProviders();
  if (providers.length === 0) {
    return NextResponse.json(
      {
        error:
          "Meet Ayo needs an AI provider key. Add OPENAI_API_KEY or the temporary free-tier GROQ_API_KEY in the server environment.",
      },
      { status: 503, headers: limitHeaders },
    );
  }

  const startedAt = Date.now();
  let latestQuestion = "Decision Contract generation";
  let sources: AyoSource[] = [];
  let input: string;
  let providerOptions: ProviderRequestOptions;

  if (contractMode) {
    const contractRequest = body as Extract<AyoRequest, { mode: "decision-contract" }>;
    input = `TODAY\n${new Date().toISOString().slice(0, 10)}\n\nCOMPLETED SESSION CONTEXT\n${contractRequest.context}\n\nCreate the Decision Contract now. Do not ask another question.`;
    providerOptions = {
      instructions: `${AYO_CONSULTING_PLAYBOOK}\n\n${DECISION_CONTRACT_PLAYBOOK}`,
      maxOutputTokens: 1_800,
      schema: DECISION_CONTRACT_SCHEMA,
      schemaName: "decision_contract",
    };
  } else {
    const adviceRequest = body as Exclude<AyoRequest, { mode: "decision-contract" }>;
    latestQuestion = adviceRequest.messages.at(-1)!.content.trim();
    const research = adviceRequest.skipResearch === true
      ? { sources: [] as Source[], tavilyAnswer: null }
      : await orchestrateSources(latestQuestion, adviceRequest.profile);
    sources = publicSources(research.sources);

    const profileText = adviceRequest.profile
      ? JSON.stringify(adviceRequest.profile)
      : "No saved business profile. Ask for only the missing context that could change the advice.";

    input = `BUSINESS PROFILE\n${profileText}\n\nCONVERSATION\n${transcript(
      adviceRequest.messages,
    )}\n\nLIVE RESEARCH PACKET\n${researchPacket(
      research.sources,
      research.tavilyAnswer,
    )}\n\nRespond to the final USER message. Do not mention this packet or the internal playbook.`;
    providerOptions = {
      instructions: AYO_CONSULTING_PLAYBOOK,
      maxOutputTokens: 1_500,
      schema: AYO_RESPONSE_SCHEMA,
      schemaName: "ayo_advice",
    };
  }

  try {
    let provider = providers[0];
    let response = await requestProvider(provider, input, providerOptions);
    let errorCode = response.ok ? null : await providerErrorCode(response);

    if (!response.ok && hasNoProviderCredit(response.status, errorCode) && providers.length > 1) {
      console.warn("Ayo provider has no credit; trying configured fallback", {
        provider: provider.name,
        fallback: providers[1].name,
      });
      provider = providers[1];
      response = await requestProvider(provider, input, providerOptions);
      errorCode = response.ok ? null : await providerErrorCode(response);
    }

    if (!response.ok && errorCode === "json_validate_failed") {
      console.warn("Ayo provider rejected structured output; retrying once", {
        provider: provider.name,
      });
      response = await requestProvider(provider, input, providerOptions);
      errorCode = response.ok ? null : await providerErrorCode(response);
    }

    if (!response.ok) {
      console.error("Ayo provider API error", {
        provider: provider.name,
        status: response.status,
        code: errorCode,
        requestId: response.headers.get("x-request-id"),
      });

      if (hasNoProviderCredit(response.status, errorCode)) {
        return NextResponse.json(
          {
            error:
              "The AI provider key is valid, but its account has no available API credit. Add provider credit or configure the free-tier Groq fallback.",
          },
          { status: 503, headers: limitHeaders },
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          { error: "The AI provider is temporarily rate-limited. Please wait and try again." },
          {
            status: 429,
            headers: {
              ...limitHeaders,
              "Retry-After": response.headers.get("retry-after") || "60",
            },
          },
        );
      }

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
    if (contractMode) {
      if (!isDecisionContractDraft(parsed)) {
        return NextResponse.json(
          { error: "Ayo returned an incomplete Decision Contract." },
          { status: 502, headers: limitHeaders },
        );
      }

      console.info("Ayo Decision Contract generated", {
        provider: provider.name,
        model: provider.model,
        durationMs: Date.now() - startedAt,
      });
      return NextResponse.json(normalizeDecisionContractDraft(parsed), { headers: limitHeaders });
    }

    if (!isModelAdvice(parsed)) {
      return NextResponse.json(
        { error: "Ayo returned an incomplete response." },
        { status: 502, headers: limitHeaders },
      );
    }

    const boundedAdvice = ensureProfessionalBoundary(parsed, latestQuestion);
    const advice: AyoAdvice = {
      ...boundedAdvice,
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
