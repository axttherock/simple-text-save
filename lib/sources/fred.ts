// ============================================================
// AYAM — FRED (Federal Reserve Economic Data) API
// Source type: LICENSED_API — free key required
// Base URL: https://api.stlouisfed.org/fred
// Covers: US macro data (interest rates, CPI, employment)
// ============================================================

import { Source } from "@/lib/types";

// Key FRED series mapped to human-readable names
const FRED_SERIES: Record<string, { name: string; unit: string }> = {
  "FEDFUNDS": { name: "Federal Funds Effective Rate", unit: "%" },
  "CPIAUCSL": { name: "Consumer Price Index for All Urban Consumers", unit: "Index" },
  "UNRATE":   { name: "Unemployment Rate", unit: "%" },
  "GDP":      { name: "Gross Domestic Product", unit: "Billions of Dollars" },
  "M2SL":     { name: "M2 Money Supply", unit: "Billions of Dollars" },
  "MORTGAGE30US": { name: "30-Year Fixed Rate Mortgage Average", unit: "%" },
};

// Topics that trigger FRED lookups (US context only)
const FRED_KEYWORDS = [
  /\binterest rate(s)?\b/i, /\bfed funds\b/i, /\bfederal reserve\b/i,
  /\binflation\b/i, /\bcpi\b/i,
  /\bunemployment\b/i, /\bjobless\b/i,
  /\bgdp\b/i,
  /\bmortgage rate(s)?\b/i,
  /\bmoney supply\b/i,
];

interface FredObservation {
  date: string;
  value: string;
}

interface FredResponse {
  observations: FredObservation[];
}

/**
 * Check if the query is relevant to US macroeconomics.
 */
function isUSContext(question: string, profileCountry?: string): boolean {
  if (profileCountry && profileCountry.toUpperCase() === "US") return true;
  const q = question.toLowerCase();
  return /\bus\b|\busa\b|\bunited states\b|\bamerica\b/.test(q);
}

/**
 * Determine which FRED series to fetch.
 */
function selectFredSeries(question: string): string[] {
  const q = question.toLowerCase();
  const selected: string[] = [];

  if (/interest rate|fed funds|federal reserve/.test(q)) {
    selected.push("FEDFUNDS");
  }
  if (/inflation|cpi|consumer price/.test(q)) {
    selected.push("CPIAUCSL");
  }
  if (/unemployment|jobless/.test(q)) {
    selected.push("UNRATE");
  }
  if (/\bgdp\b|gross domestic/.test(q)) {
    selected.push("GDP");
  }
  if (/mortgage rate/.test(q)) {
    selected.push("MORTGAGE30US");
  }
  if (/money supply/.test(q)) {
    selected.push("M2SL");
  }

  // Fallback to top indicators if general macro keywords match
  if (selected.length === 0) {
    selected.push("FEDFUNDS", "UNRATE", "CPIAUCSL");
  }

  return [...new Set(selected)].slice(0, 3); // Max 3 per call
}

async function fetchFredSeries(
  seriesId: string,
  apiKey: string,
  retrievalTimestamp: string
): Promise<Source | null> {
  try {
    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=desc&limit=1`;
    
    const res = await fetch(url, {
      headers: { "User-Agent": "AYAM-BusinessBrain/1.0" },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;

    const data: FredResponse = await res.json();
    const obs = data.observations?.[0];
    
    if (!obs || obs.value === ".") return null; // FRED returns "." for missing data

    const meta = FRED_SERIES[seriesId];
    const valueNum = parseFloat(obs.value);
    
    let formattedValue = obs.value;
    if (!isNaN(valueNum)) {
       formattedValue = meta?.unit === "%" ? `${valueNum.toFixed(2)}%` : 
                        meta?.unit === "Billions of Dollars" ? `$${valueNum.toLocaleString()}B` : 
                        valueNum.toLocaleString();
    }

    const snippet = `United States — ${meta?.name ?? seriesId}: ${formattedValue} (as of ${obs.date})`;

    return {
      url: `https://fred.stlouisfed.org/series/${seriesId}`,
      title: `FRED: ${meta?.name ?? seriesId} (${obs.date})`,
      organization: "St. Louis Fed (FRED)",
      publicationDate: obs.date,
      retrievalTimestamp,
      geography: "US",
      language: "en",
      accessStatus: "LICENSED_API",
      reliability: "HIGH",
      snippet,
    };
  } catch {
    return null;
  }
}

/**
 * Main entry: fetch FRED data if US context and relevant keywords found.
 */
export async function fetchFredData(
  question: string,
  profileCountry?: string
): Promise<Source[]> {
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) return []; // Fail gracefully if no key

  const isRelevant = FRED_KEYWORDS.some((p) => p.test(question));
  if (!isRelevant) return [];
  
  if (!isUSContext(question, profileCountry)) return [];

  const series = selectFredSeries(question);
  const retrievalTimestamp = new Date().toISOString();

  const results = await Promise.allSettled(
    series.map((s) => fetchFredSeries(s, apiKey, retrievalTimestamp))
  );

  return results
    .filter(
      (r): r is PromiseFulfilledResult<Source> =>
        r.status === "fulfilled" && r.value !== null
    )
    .map((r) => r.value);
}
