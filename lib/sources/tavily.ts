// ============================================================
// AYAM — Tavily Search API integration (spec §3, §4)
// Data source: Tavily Search (https://tavily.com)
// Access status: LICENSED_API (free tier)
// ============================================================

import { Source } from "@/lib/types";

export interface TavilySearchResult {
  title: string;
  url: string;
  content: string;        // Relevant snippet extracted by Tavily
  score: number;          // Relevance score 0–1
  published_date?: string;
}

export interface TavilyResponse {
  query: string;
  answer?: string;        // Tavily's own synthesized answer (if requested)
  results: TavilySearchResult[];
}

/**
 * Calls the Tavily Search API with a business-focused query.
 * Returns null if the API call fails or returns no results — callers
 * must handle the null case honestly (spec §2: never fabricate).
 */
export async function searchTavily(
  query: string
): Promise<{ tavilyAnswer: string | null; sources: Source[] } | null> {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    // No key — caller should switch to mock mode
    return null;
  }

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: "advanced",  // More thorough results
        include_answer: true,      // Request Tavily's synthesized answer
        include_raw_content: false,
        max_results: 6,
        include_domains: [],       // No domain filter — broad search
        exclude_domains: [],
      }),
    });

    if (!response.ok) {
      console.error(
        `Tavily API error: ${response.status} ${response.statusText}`
      );
      return null;
    }

    const data: TavilyResponse = await response.json();
    const retrievalTimestamp = new Date().toISOString();

    if (!data.results || data.results.length === 0) {
      return null;
    }

    const sources: Source[] = data.results.map((result) => ({
      url: result.url,
      title: result.title,
      organization: extractOrganization(result.url),
      publicationDate: result.published_date,
      retrievalTimestamp,
      geography: undefined,  // Tavily doesn't surface geo metadata; enriched later
      language: "en",        // Tavily defaults to English; extend in Phase 1
      accessStatus: "LICENSED_API" as const,
      reliability: scoreSourceReliability(result.url, result.score),
      snippet: result.content,
    }));

    return {
      tavilyAnswer: data.answer ?? null,
      sources,
    };
  } catch (err) {
    console.error("Tavily fetch error:", err);
    return null;
  }
}

/**
 * Heuristic: extract a human-readable organization name from a URL.
 * E.g. "worldbank.org" → "World Bank", "rbi.org.in" → "RBI"
 */
function extractOrganization(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const knownOrgs: Record<string, string> = {
      "worldbank.org": "World Bank",
      "imf.org": "IMF",
      "rbi.org.in": "Reserve Bank of India",
      "mospi.gov.in": "MoSPI (India)",
      "bls.gov": "U.S. Bureau of Labor Statistics",
      "data.gov.in": "Government of India Open Data",
      "reuters.com": "Reuters",
      "bloomberg.com": "Bloomberg",
      "ft.com": "Financial Times",
      "economist.com": "The Economist",
      "timesofindia.com": "Times of India",
      "moneycontrol.com": "Moneycontrol",
      "livemint.com": "Mint",
      "statista.com": "Statista",
      "census.gov": "U.S. Census Bureau",
      "oecd.org": "OECD",
      "who.int": "WHO",
    };
    return knownOrgs[hostname] ?? hostname;
  } catch {
    return "Unknown";
  }
}

/**
 * Heuristic reliability scoring from source URL and Tavily relevance score.
 * Per spec §4 — every source gets a reliability classification.
 */
function scoreSourceReliability(
  url: string,
  relevanceScore: number
): "HIGH" | "MODERATE" | "LOW" | "UNKNOWN" {
  const highReliabilityDomains = [
    "worldbank.org",
    "imf.org",
    "rbi.org.in",
    "bls.gov",
    "oecd.org",
    "who.int",
    "census.gov",
    "data.gov.in",
    "mospi.gov.in",
    "sebi.gov.in",
    "ft.com",
    "reuters.com",
    "economist.com",
    "bloomberg.com",
  ];

  const moderateReliabilityDomains = [
    "statista.com",
    "timesofindia.com",
    "moneycontrol.com",
    "livemint.com",
    "businessstandard.com",
    "economictimes.indiatimes.com",
    "techcrunch.com",
    "forbes.com",
    "harvard.edu",
    "mckinsey.com",
    "bcg.com",
  ];

  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    if (
      highReliabilityDomains.some(
        (d) => hostname === d || hostname.endsWith("." + d)
      )
    ) {
      return "HIGH";
    }
    if (
      moderateReliabilityDomains.some(
        (d) => hostname === d || hostname.endsWith("." + d)
      )
    ) {
      return "MODERATE";
    }
    // Fall back to Tavily's relevance score as a proxy
    return relevanceScore >= 0.7 ? "MODERATE" : "LOW";
  } catch {
    return "UNKNOWN";
  }
}
