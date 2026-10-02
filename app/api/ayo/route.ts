import { randomUUID } from "node:crypto";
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
import {
  ayoResponseHeaders,
  configuredProviders,
  ProviderFailure,
  ProviderRequestOptions,
  routeStructuredProvider,
} from "@/lib/advisor/provider-router";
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

function hasNoProviderCredit(failure: ProviderFailure): boolean {
  return (
    failure.status === 429 &&
    (failure.code === "insufficient_quota" || failure.code === "credit_balance_exhausted")
  );
}

function providerFailureResponse(
  failure: ProviderFailure,
  contractMode: boolean,
  headers: Record<string, string>,
): NextResponse {
  if (hasNoProviderCredit(failure)) {
    return NextResponse.json(
      {
        error:
          "The AI provider key is valid, but its account has no available API credit. Add provider credit or configure the free-tier Groq fallback.",
      },
      { status: 503, headers },
    );
  }

  if (failure.kind === "rate_limited") {
    return NextResponse.json(
      { error: "The AI provider is temporarily rate-limited. Please wait and try again." },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": failure.retryAfter || "60",
        },
      },
    );
  }

  if (failure.kind === "timeout") {
    return NextResponse.json(
      { error: "Ayo took too long to answer. Please try again with a shorter question." },
      { status: 504, headers },
    );
  }

  if (failure.kind === "empty_output") {
    return NextResponse.json(
      { error: "Ayo returned an empty response." },
      { status: 502, headers },
    );
  }

  if (failure.kind === "schema_invalid") {
    return NextResponse.json(
      {
        error: contractMode
          ? "Ayo returned an incomplete Decision Contract."
          : "Ayo returned an incomplete response.",
      },
      { status: 502, headers },
    );
  }

  return NextResponse.json(
    { error: "Ayo could not complete the analysis. Please try again in a moment." },
    { status: 502, headers },
  );
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = randomUUID();
  const rateLimit = consumeAyoRequest(req.headers);
  const limitHeaders = ayoResponseHeaders(rateLimitHeaders(rateLimit), requestId);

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
    const routed = await routeStructuredProvider<unknown>({
      providers,
      input,
      options: providerOptions,
      validate: (value): value is unknown =>
        contractMode ? isDecisionContractDraft(value) : isModelAdvice(value),
      requestId,
    });

    if (!routed.ok) {
      return providerFailureResponse(routed.failure, contractMode, limitHeaders);
    }

    const provider = routed.provider;
    const parsed = routed.value;
    const payload = routed.payload;
    const successHeaders = ayoResponseHeaders(limitHeaders, requestId, routed);

    if (contractMode) {
      if (!isDecisionContractDraft(parsed)) {
        return providerFailureResponse(
          {
            provider: provider.name,
            kind: "schema_invalid",
            status: null,
            code: null,
            retryAfter: null,
          },
          true,
          limitHeaders,
        );
      }

      console.info("Ayo Decision Contract generated", {
        event: "ayo_decision_contract_generated",
        requestId,
        provider: provider.name,
        model: provider.model,
        durationMs: Date.now() - startedAt,
        usedFallback: routed.usedFallback,
      });
      return NextResponse.json(normalizeDecisionContractDraft(parsed), { headers: successHeaders });
    }

    if (!isModelAdvice(parsed)) {
      return providerFailureResponse(
        {
          provider: provider.name,
          kind: "schema_invalid",
          status: null,
          code: null,
          retryAfter: null,
        },
        false,
        limitHeaders,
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
      event: "ayo_request_completed",
      requestId,
      provider: provider.name,
      model: provider.model,
      durationMs: Date.now() - startedAt,
      usedFallback: routed.usedFallback,
      sourceCount: sources.length,
      inputTokens: usage?.input_tokens,
      outputTokens: usage?.output_tokens,
      totalTokens: usage?.total_tokens,
    });

    return NextResponse.json(advice, { headers: successHeaders });
  } catch (error) {
    const errorName =
      error && typeof error === "object" && "name" in error
        ? String((error as { name: unknown }).name)
        : "UnknownError";
    console.error("Meet Ayo route failed", {
      event: "ayo_route_failed",
      requestId,
      errorName,
    });
    return NextResponse.json(
      { error: "Ayo could not reach the advisory service. Please try again." },
      { status: 502, headers: limitHeaders },
    );
  }
}
