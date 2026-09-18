import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequest, AnalyzeError, AnalysisResult, DecisionOutput } from "@/lib/types";
import { getMockResult, getMockLowDataResult } from "@/lib/sources/mock";
import { buildEvidenceClaims, overallConfidence } from "@/lib/evidence";
import { assessRelevance } from "@/lib/relevance";
import { orchestrateSources } from "@/lib/orchestrator";
import { formatDecision } from "@/lib/decision";

// ============================================================
// POST /api/analyze
//
// Accepts: { question: string, profile?: BusinessProfile }
// Returns: DecisionOutput | AnalyzeError
//
// Core loop (Phase 1):
//   1. Validate input
//   2. Short-circuit unanswerable questions
//   3. Mock mode fallback
//   4. Call Orchestrator (Tavily, WB, FRED, REST Countries)
//   5. Relevance gate
//   6. Format as One-Decision Output (spec §36, §48)
// ============================================================

const UNANSWERABLE_PATTERNS = [
  /\bfictional\b/i, /\bfake\b/i, /\binvented\b/i,
  /\bmade.?up\b/i, /\bdoesn.?t exist\b/i, /\bnon.?existent\b/i,
  /\bimaginary\b/i,
];

function isObviouslyUnanswerable(question: string): boolean {
  return UNANSWERABLE_PATTERNS.some((p) => p.test(question));
}

function buildLowDataResult(question: string, reason: string): AnalysisResult {
  return {
    question,
    summary: "Insufficient data was found to answer this question reliably.",
    claims: [],
    confidence: "INSUFFICIENT",
    lowDataFlag: true,
    lowDataMessage:
      reason +
      " Consider testing your assumption cheaply — for example, a small advertising campaign, a landing page, or 10 customer interviews — before investing further.",
    isMock: false,
    analyzedAt: new Date().toISOString(),
  };
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: AnalyzeRequest;

  try {
    body = await req.json();
  } catch {
    const err: AnalyzeError = { error: "Invalid JSON body.", code: "UNKNOWN" };
    return NextResponse.json(err, { status: 400 });
  }

  const question = (body.question ?? "").trim();
  const profile = body.profile;

  if (!question) {
    const err: AnalyzeError = { error: "Question cannot be empty.", code: "EMPTY_QUESTION" };
    return NextResponse.json(err, { status: 400 });
  }

  // ── Step 2: Short-circuit for obviously unknowable questions ──
  if (isObviouslyUnanswerable(question)) {
    const rawResult = buildLowDataResult(
      question,
      "This question appears to ask about a fictional, private, or non-existent entity. No public data source can reliably answer this."
    );
    return NextResponse.json(formatDecision(rawResult), { status: 200 });
  }

  // ── Step 3: Mock mode (no API key) ───────────────────────────
  if (!process.env.TAVILY_API_KEY) {
    const mockRes = getMockResult(question);
    return NextResponse.json(formatDecision(mockRes), { status: 200 });
  }

  // ── Step 4: Orchestrate Sources ───────────────────────────────
  const { tavilyAnswer, sources } = await orchestrateSources(question, profile);

  if (sources.length === 0) {
    const rawResult = buildLowDataResult(
      question,
      "No reliable public data was found for this question. This may mean the topic is too niche, too local, or requires proprietary data sources not available in Phase 1."
    );
    return NextResponse.json(formatDecision(rawResult), { status: 200 });
  }

  // ── Step 5: Relevance gate ────────────────────────────────────
  const relevance = assessRelevance(question, sources, tavilyAnswer);

  if (!relevance.isRelevant) {
    const rawResult = buildLowDataResult(
      question,
      relevance.reason ??
        "The sources found do not appear to be relevant to this specific question. No reliable answer can be constructed without fabricating information."
    );
    return NextResponse.json(formatDecision(rawResult), { status: 200 });
  }

  // ── Step 6: Build result ──────────────────────────────────────
  const claims = buildEvidenceClaims(sources, tavilyAnswer);
  const confidence = overallConfidence(claims);

  const summary =
    tavilyAnswer ??
    claims[0]?.text ??
    "Analysis complete — see sourced evidence below.";

  const rawResult: AnalysisResult = {
    question,
    summary,
    claims,
    confidence,
    lowDataFlag: false,
    isMock: false,
    analyzedAt: new Date().toISOString(),
  };

  const decisionOutput = formatDecision(rawResult);

  return NextResponse.json(decisionOutput, { status: 200 });
}
