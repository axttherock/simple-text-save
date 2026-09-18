// ============================================================
// AYAM — World Bank Open Data API (spec §3, §4)
// Source type: OFFICIAL_API — free, no key, official data
// Base URL: https://api.worldbank.org/v2
// Covers: GDP, inflation, population, trade, income for 200+ countries
// ============================================================

import { Source } from "@/lib/types";

// Key World Bank indicator codes mapped to human-readable names
const INDICATORS: Record<string, { name: string; unit: string }> = {
  "NY.GDP.MKTP.CD":   { name: "GDP (current USD)",                unit: "USD" },
  "NY.GDP.PCAP.CD":   { name: "GDP per capita (current USD)",     unit: "USD" },
  "FP.CPI.TOTL.ZG":   { name: "Inflation, consumer prices (%)",   unit: "%" },
  "SP.POP.TOTL":      { name: "Population, total",                unit: "persons" },
  "SL.UEM.TOTL.ZS":   { name: "Unemployment rate (%)",            unit: "%" },
  "NE.EXP.GNFS.ZS":   { name: "Exports of goods and services (% GDP)", unit: "% GDP" },
  "NE.IMP.GNFS.ZS":   { name: "Imports of goods and services (% GDP)", unit: "% GDP" },
  "IC.BUS.EASE.XQ":   { name: "Ease of doing business score",     unit: "score" },
  "GC.DOD.TOTL.GD.ZS":{ name: "Government debt (% GDP)",          unit: "% GDP" },
};

// Topics/keywords that trigger World Bank lookups
const MACRO_KEYWORDS = [
  /\bgdp\b/i, /\bgross domestic/i,
  /\binflation\b/i, /\bcpi\b/i, /\bconsumer price/i,
  /\bpopulation\b/i, /\bdemograph/i,
  /\bunemployment\b/i, /\bjobless/i,
  /\beconom/i, /\bmacro/i,
  /\bpurchasing power\b/i, /\bincome\b/i,
  /\btrade\b/i, /\bexport\b/i, /\bimport\b/i,
  /\bbusiness environment\b/i, /\bease of doing business\b/i,
  /\bmarket size\b/i, /\bmarket growth\b/i,
];

// Country name → ISO 2-letter code mapping (common countries; extensible)
const COUNTRY_CODES: Record<string, string> = {
  india: "IN", "united states": "US", usa: "US", america: "US",
  china: "CN", brazil: "BR", nigeria: "NG", indonesia: "ID",
  pakistan: "PK", bangladesh: "BD", mexico: "MX", ethiopia: "ET",
  germany: "DE", "united kingdom": "GB", uk: "GB", france: "FR",
  japan: "JP", russia: "RU", "south africa": "ZA", kenya: "KE",
  egypt: "EG", turkey: "TR", "saudi arabia": "SA", uae: "AE",
  "united arab emirates": "AE", australia: "AU", canada: "CA",
  argentina: "AR", colombia: "CO", vietnam: "VN", thailand: "TH",
  malaysia: "MY", philippines: "PH", ghana: "GH", tanzania: "TZ",
  ukraine: "UA", poland: "PL", "south korea": "KR", korea: "KR",
  singapore: "SG", "new zealand": "NZ", spain: "ES", italy: "IT",
};

interface WorldBankPoint {
  date: string;
  value: number | null;
}

interface WorldBankResponse {
  [0]: { page: number; pages: number; total: number };
  [1]: Array<{
    indicator: { id: string; value: string };
    country: { id: string; value: string };
    date: string;
    value: number | null;
  }>;
}

/**
 * Detect which country code to use from the question text + profile.
 */
function detectCountryCode(
  question: string,
  profileCountry?: string
): string | null {
  if (profileCountry) return profileCountry.toUpperCase();
  const q = question.toLowerCase();
  for (const [name, code] of Object.entries(COUNTRY_CODES)) {
    if (q.includes(name)) return code;
  }
  return null;
}

/**
 * Determine which indicators to fetch based on question content.
 */
function selectIndicators(question: string): string[] {
  const q = question.toLowerCase();
  const selected: string[] = [];

  if (/\bgdp\b|gross domestic|market size|economy size/.test(q)) {
    selected.push("NY.GDP.MKTP.CD", "NY.GDP.PCAP.CD");
  }
  if (/inflation|cpi|consumer price|price level|cost of living/.test(q)) {
    selected.push("FP.CPI.TOTL.ZG");
  }
  if (/population|demographic|market size|consumer base/.test(q)) {
    selected.push("SP.POP.TOTL");
  }
  if (/unemployment|jobless|labour market|labor market/.test(q)) {
    selected.push("SL.UEM.TOTL.ZS");
  }
  if (/trade|export|import/.test(q)) {
    selected.push("NE.EXP.GNFS.ZS", "NE.IMP.GNFS.ZS");
  }
  if (/ease of doing business|business environment|starting a business/.test(q)) {
    selected.push("IC.BUS.EASE.XQ");
  }
  // Default: GDP + population if nothing specific matched but macro keywords present
  if (selected.length === 0) {
    selected.push("NY.GDP.MKTP.CD", "SP.POP.TOTL");
  }

  return [...new Set(selected)].slice(0, 3); // Max 3 indicators per call
}

/**
 * Fetch a single indicator for a country from the World Bank API.
 * Returns the most recent non-null value.
 */
async function fetchIndicator(
  countryCode: string,
  indicatorCode: string,
  retrievalTimestamp: string
): Promise<Source | null> {
  try {
    const url =
      `https://api.worldbank.org/v2/country/${countryCode}/indicator/${indicatorCode}` +
      `?format=json&mrv=3&per_page=3`; // mrv=3: most recent 3 values

    const res = await fetch(url, {
      headers: { "User-Agent": "AYAM-BusinessBrain/1.0 (research tool)" },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;

    const data: WorldBankResponse = await res.json();
    const rows = data[1];
    if (!rows || rows.length === 0) return null;

    // Find most recent non-null value
    const latest = rows.find((r) => r.value !== null);
    if (!latest || latest.value === null) return null;

    const meta = INDICATORS[indicatorCode];
    const formatted = formatValue(latest.value, meta?.unit ?? "");
    const countryName = latest.country.value;
    const snippet = `${countryName} — ${meta?.name ?? indicatorCode}: ${formatted} (${latest.date})`;

    return {
      url: `https://data.worldbank.org/indicator/${indicatorCode}?locations=${countryCode}`,
      title: `World Bank: ${meta?.name ?? indicatorCode} — ${countryName} (${latest.date})`,
      organization: "World Bank",
      publicationDate: latest.date,
      retrievalTimestamp,
      geography: countryCode,
      language: "en",
      accessStatus: "OFFICIAL_API",
      reliability: "HIGH",
      snippet,
    };
  } catch {
    return null;
  }
}

function formatValue(value: number, unit: string): string {
  if (unit === "USD") {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toLocaleString()}`;
  }
  if (unit === "%") return `${value.toFixed(2)}%`;
  if (unit === "% GDP") return `${value.toFixed(2)}% of GDP`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  return value.toLocaleString();
}

/**
 * Main entry: fetch World Bank data relevant to the question + profile.
 * Returns array of Source objects (empty array if not applicable).
 */
export async function fetchWorldBankData(
  question: string,
  profileCountry?: string
): Promise<Source[]> {
  // Only call World Bank if the question is macro-relevant
  const isMacroRelevant = MACRO_KEYWORDS.some((p) => p.test(question));
  if (!isMacroRelevant) return [];

  const countryCode = detectCountryCode(question, profileCountry);
  if (!countryCode) return []; // No country detected — skip

  const indicators = selectIndicators(question);
  const retrievalTimestamp = new Date().toISOString();

  const results = await Promise.allSettled(
    indicators.map((ind) => fetchIndicator(countryCode, ind, retrievalTimestamp))
  );

  return results
    .filter(
      (r): r is PromiseFulfilledResult<Source> =>
        r.status === "fulfilled" && r.value !== null
    )
    .map((r) => r.value);
}
