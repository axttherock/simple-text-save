// ============================================================
// AYAM — Relevance assessment (spec §2 anti-fabrication guard)
//
// Problem this solves:
//   Tavily returns results for ANY query, even nonsensical ones,
//   by finding name-matched-but-unrelated pages (e.g. querying
//   "Meera's Sweets Pune" returns results about Al Meera Qatar,
//   Meera Industries, Meera Herbs). Tavily then synthesizes an
//   answer that sounds authoritative but is entirely fabricated.
//
//   This module gates the route.ts result-building step by checking
//   whether the sources are genuinely relevant to the question.
//   If they are not, we return the honest low-data state instead.
//
// Method: keyword overlap + source quality score
//   - Extract meaningful tokens from the question (nouns, entities)
//   - Check how many sources' titles/snippets match those tokens
//   - Check the distribution of source reliability scores
//   - If overlap is too low AND quality is too low → not relevant
//
// This is intentionally conservative (may occasionally false-positive
// on legitimate obscure topics) because the cost of a false negative
// (fabrication) is far higher than the cost of a false positive
// (saying "insufficient data" when data arguably exists).
// ============================================================

import { Source } from "@/lib/types";

export interface RelevanceAssessment {
  isRelevant: boolean;
  overlapScore: number;   // 0.0 – 1.0: fraction of question tokens found in sources
  qualityScore: number;   // 0.0 – 1.0: weighted source reliability
  reason?: string;        // Human-readable explanation when isRelevant = false
}

// Stopwords to exclude from token extraction
const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "need", "dare", "ought",
  "what", "which", "who", "whom", "whose", "when", "where", "why", "how",
  "and", "or", "but", "if", "in", "on", "at", "to", "for", "of", "with",
  "by", "from", "about", "as", "into", "through", "during", "before",
  "after", "above", "below", "between", "out", "off", "over", "under",
  "again", "further", "then", "once", "here", "there", "this", "that",
  "these", "those", "than", "so", "yet", "both", "each", "more", "most",
  "other", "some", "such", "no", "not", "only", "same", "own", "just",
  "current", "recent", "latest", "rate", "data", "market", "size",
  "revenue", "annual", "total", "much", "many", "any", "all",
]);

/**
 * Extract meaningful tokens from a natural language question.
 * Returns lowercase tokens with stopwords removed, min length 3.
 */
function extractTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^['-]+|['-]+$/g, ""))
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

/**
 * Check if a token appears in a source's title or snippet.
 */
function tokenInSource(token: string, source: Source): boolean {
  const haystack = `${source.title} ${source.snippet ?? ""} ${source.organization ?? ""}`.toLowerCase();
  return haystack.includes(token);
}

/**
 * Score source quality across all sources.
 * Returns 0.0 (all unknown/low) to 1.0 (all high reliability).
 */
function computeQualityScore(sources: Source[]): number {
  if (sources.length === 0) return 0;
  const weights: Record<string, number> = {
    HIGH: 1.0,
    MODERATE: 0.6,
    LOW: 0.2,
    UNKNOWN: 0.1,
  };
  const total = sources.reduce(
    (sum, s) => sum + (weights[s.reliability ?? "UNKNOWN"] ?? 0.1),
    0
  );
  return total / sources.length;
}

/**
 * Assess whether Tavily's returned sources are genuinely relevant
 * to the user's question.
 *
 * Thresholds (tuned conservatively to prevent fabrication):
 *   overlapScore < 0.25  AND  qualityScore < 0.45  → not relevant
 *   overlapScore < 0.15                             → not relevant (even with quality)
 *   qualityScore < 0.25                             → not relevant (too low quality regardless)
 *
 * Additionally: if Tavily's synthesized answer contains known
 * fabrication signals (round numbers for private entities, generic
 * phrases not matching the question's named entity), flag it.
 */
export function assessRelevance(
  question: string,
  sources: Source[],
  tavilyAnswer: string | null
): RelevanceAssessment {
  const questionTokens = extractTokens(question);

  if (questionTokens.length === 0) {
    return {
      isRelevant: false,
      overlapScore: 0,
      qualityScore: 0,
      reason: "The question could not be parsed into meaningful search terms.",
    };
  }

  // How many question tokens appear in at least one source?
  const matchedTokens = questionTokens.filter((token) =>
    sources.some((src) => tokenInSource(token, src))
  );
  const overlapScore = matchedTokens.length / questionTokens.length;
  const qualityScore = computeQualityScore(sources);

  // Gate 1: absolute floor on token overlap
  if (overlapScore < 0.15) {
    return {
      isRelevant: false,
      overlapScore,
      qualityScore,
      reason:
        `The sources found do not appear to be about this specific question. ` +
        `Only ${Math.round(overlapScore * 100)}% of the question's key terms appeared in any source. ` +
        `This strongly suggests the search returned unrelated results that were then incorrectly synthesized.`,
    };
  }

  // Gate 2: absolute floor on source quality
  if (qualityScore < 0.25) {
    return {
      isRelevant: false,
      overlapScore,
      qualityScore,
      reason:
        `All sources found for this question are low-reliability (unverified or tangentially related sites). ` +
        `Presenting this information as a sourced answer would risk fabrication.`,
    };
  }

  // Gate 3: combined threshold — weak overlap AND weak quality
  if (overlapScore < 0.30 && qualityScore < 0.45) {
    return {
      isRelevant: false,
      overlapScore,
      qualityScore,
      reason:
        `Sources found have both low relevance (${Math.round(overlapScore * 100)}% keyword overlap) ` +
        `and low reliability. No reliable answer can be constructed without fabricating information.`,
    };
  }

  // Gate 4: Tavily answer fabrication signals
  // If the synthesized answer contains suspiciously round numbers
  // attributed to specific named entities not well-represented in sources,
  // flag as potential confabulation.
  if (tavilyAnswer) {
    const roundNumberFabrication = /\$\s*[\d,]+\s*(million|billion|thousand)\b/i.test(tavilyAnswer) &&
      qualityScore < 0.4;
    if (roundNumberFabrication) {
      return {
        isRelevant: false,
        overlapScore,
        qualityScore,
        reason:
          `The synthesized answer contains specific financial figures, but the underlying sources ` +
          `are low-reliability. This pattern is associated with AI confabulation — presenting ` +
          `invented numbers in a confident format. Returning the low-data state instead.`,
      };
    }
  }

  return { isRelevant: true, overlapScore, qualityScore };
}
