// ============================================================
// AYAM — Source Orchestrator
// Receives question + profile, parallelizes data fetches,
// and merges all returned sources.
// ============================================================

import { Source, BusinessProfile } from "@/lib/types";
import { searchTavily } from "@/lib/sources/tavily";
import { fetchWorldBankData } from "@/lib/sources/worldbank";
import { fetchFredData } from "@/lib/sources/fred";
import { fetchRestCountriesData } from "@/lib/sources/restcountries";

export interface OrchestratorResult {
  tavilyAnswer: string | null;
  sources: Source[];
}

/**
 * Augment the question with context from the business profile
 * so Tavily searches are more targeted (e.g. "India-based bakery owner asking...").
 */
function enrichQuestionWithProfile(question: string, profile?: BusinessProfile): string {
  if (!profile) return question;
  
  const ctxParts = [];
  if (profile.industry) ctxParts.push(`${profile.industry} industry`);
  if (profile.productCategory) ctxParts.push(`focusing on ${profile.productCategory}`);
  if (profile.city || profile.country) {
    const loc = [profile.city, profile.country].filter(Boolean).join(", ");
    ctxParts.push(`based in ${loc}`);
  }

  if (ctxParts.length === 0) return question;

  const contextStr = `Context: The user is in the ${ctxParts.join(", ")}. `;
  return `${contextStr}\nQuestion: ${question}`;
}

export async function orchestrateSources(
  question: string,
  profile?: BusinessProfile
): Promise<OrchestratorResult> {
  const enrichedQuestion = enrichQuestionWithProfile(question, profile);

  // Fire all source fetches in parallel
  const [tavilyRes, wbRes, fredRes, restCountriesRes] = await Promise.allSettled([
    searchTavily(enrichedQuestion),
    fetchWorldBankData(question, profile?.country),
    fetchFredData(question, profile?.country),
    fetchRestCountriesData(question, profile?.country),
  ]);

  const allSources: Source[] = [];
  let tavilyAnswer: string | null = null;

  if (tavilyRes.status === "fulfilled" && tavilyRes.value) {
    allSources.push(...tavilyRes.value.sources);
    tavilyAnswer = tavilyRes.value.tavilyAnswer;
  }

  if (wbRes.status === "fulfilled" && wbRes.value) {
    allSources.push(...wbRes.value);
  }

  if (fredRes.status === "fulfilled" && fredRes.value) {
    allSources.push(...fredRes.value);
  }

  if (restCountriesRes.status === "fulfilled" && restCountriesRes.value) {
    allSources.push(...restCountriesRes.value);
  }

  return { tavilyAnswer, sources: allSources };
}
