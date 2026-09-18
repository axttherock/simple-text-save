// ============================================================
// AYAM — One-Decision Engine (spec §36, §48)
//
// Converts the raw AnalysisResult into the structured DecisionOutput
// required by the "one-decision rule" format.
// ============================================================

import { AnalysisResult, DecisionOutput } from "@/lib/types";

export function formatDecision(result: AnalysisResult): DecisionOutput {
  // Synthesize a primary recommendation from the summary.
  // In a full LLM implementation, we would instruct the LLM to format this strictly.
  // For Phase 1, we extract the first sentence of the summary as the primary recommendation
  // and the rest as "why it matters".
  
  const sentences = result.summary.split(/(?<=[.!?])\s+/);
  
  let primaryRecommendation = sentences[0] || "Consider reviewing the data below to inform your next steps.";
  let whyItMatters = sentences.slice(1).join(" ");
  
  if (!whyItMatters) {
    whyItMatters = "This conclusion is drawn from the retrieved public data and models.";
  }

  // Derive "What could go wrong" (Risk)
  // Look for risk-related words in the evidence claims
  let whatCouldGoWrong = "Macroeconomic shifts or competitive responses could alter these projections.";
  const riskKeywords = [/risk/i, /challenge/i, /decline/i, /downside/i, /threat/i, /fail/i, /disrupt/i];
  
  for (const claim of result.claims) {
    if (riskKeywords.some(k => k.test(claim.text))) {
      whatCouldGoWrong = claim.text;
      break;
    }
  }

  // Derive cheap test suggestion (spec §35)
  let cheapTestSuggestion = undefined;
  if (result.lowDataFlag) {
    cheapTestSuggestion = "Consider a small-scale test: run a limited ad campaign, create a landing page, or interview 10 potential customers to gather proprietary data before investing further.";
  }

  // Format confidence plain string
  const confMap: Record<string, string> = {
    HIGH: "High confidence",
    MODERATE: "Moderate confidence",
    LOW: "Low confidence",
    INSUFFICIENT: "Insufficient data"
  };
  const sourceCount = result.claims.reduce((acc, c) => acc + c.sources.length, 0);
  const confidencePlain = `${confMap[result.confidence]} — based on ${sourceCount} public source${sourceCount === 1 ? '' : 's'}`;

  return {
    primaryRecommendation,
    whyItMatters,
    whatCouldGoWrong,
    cheapTestSuggestion,
    confidencePlain,
    fullResult: result
  };
}
