// ============================================================
// AYAM — REST Countries API v3.1 (spec §5, §6)
// Source type: PUBLIC_ACCESS — free, no key
// Base URL: https://restcountries.com/v3.1
// Covers: Country metadata (currency, region, languages, borders, pop)
// ============================================================

import { Source } from "@/lib/types";

// Common country names mapping for robust detection
const COUNTRY_NAMES = [
  "india", "united states", "usa", "america", "china", "brazil", "nigeria",
  "indonesia", "pakistan", "bangladesh", "mexico", "ethiopia", "germany",
  "united kingdom", "uk", "france", "japan", "russia", "south africa",
  "kenya", "egypt", "turkey", "saudi arabia", "uae", "united arab emirates",
  "australia", "canada", "argentina", "colombia", "vietnam", "thailand",
  "malaysia", "philippines", "ghana", "tanzania", "ukraine", "poland",
  "south korea", "korea", "singapore", "new zealand", "spain", "italy"
];

interface RestCountryResponse {
  name: { common: string; official: string };
  cca2: string; // ISO 2-letter code
  region: string;
  subregion: string;
  population: number;
  area: number;
  currencies?: Record<string, { name: string; symbol: string }>;
  languages?: Record<string, string>;
  borders?: string[];
}

function detectCountryName(question: string, profileCountry?: string): string | null {
  if (profileCountry) {
    // Basic mapping of ISO code back to name for REST countries search if it's a 2-letter code
    if (profileCountry.length === 2) {
       return null; // For v3.1, alpha code is better if it's 2 letters, handled separately if needed
    }
    return profileCountry; 
  }
  
  const q = question.toLowerCase();
  for (const name of COUNTRY_NAMES) {
    if (q.includes(name)) {
      return name === "usa" || name === "america" ? "united states" :
             name === "uk" ? "united kingdom" : 
             name === "uae" ? "united arab emirates" : name;
    }
  }
  return null;
}

export async function fetchRestCountriesData(
  question: string,
  profileCountryCode?: string
): Promise<Source[]> {
  const retrievalTimestamp = new Date().toISOString();
  let url = "";

  // Prefer looking up by profile ISO code if present
  if (profileCountryCode && profileCountryCode.length === 2) {
    url = `https://restcountries.com/v3.1/alpha/${profileCountryCode.toLowerCase()}`;
  } else {
    const detectedName = detectCountryName(question, profileCountryCode);
    if (!detectedName) return [];
    url = `https://restcountries.com/v3.1/name/${encodeURIComponent(detectedName)}?fullText=true`;
  }

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "AYAM-BusinessBrain/1.0" },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      // Fallback: try non-fullText if fullText fails and we searched by name
      if (url.includes("fullText=true")) {
         const fallbackUrl = url.replace("?fullText=true", "");
         const resFallback = await fetch(fallbackUrl, { signal: AbortSignal.timeout(5000) });
         if (!resFallback.ok) return [];
         const dataFallback = await resFallback.json();
         return processRestCountriesData(dataFallback, retrievalTimestamp);
      }
      return [];
    }

    const data: RestCountryResponse[] = await res.json();
    return processRestCountriesData(data, retrievalTimestamp);

  } catch {
    return [];
  }
}

function processRestCountriesData(data: RestCountryResponse[], retrievalTimestamp: string): Source[] {
  if (!data || data.length === 0) return [];
  const country = data[0]; // Take the primary match

  let currencyStr = "Unknown";
  if (country.currencies) {
    currencyStr = Object.values(country.currencies)
      .map((c) => `${c.name} (${c.symbol})`)
      .join(", ");
  }

  let languageStr = "Unknown";
  if (country.languages) {
    languageStr = Object.values(country.languages).join(", ");
  }

  const snippet = `${country.name.official} (${country.cca2}) is located in ${country.region} (${country.subregion}). ` +
                  `Population: ${country.population.toLocaleString()}. ` +
                  `Currency: ${currencyStr}. Languages: ${languageStr}.`;

  return [
    {
      url: `https://restcountries.com/v3.1/alpha/${country.cca2}`,
      title: `Country Metadata: ${country.name.common}`,
      organization: "REST Countries",
      retrievalTimestamp,
      geography: country.cca2,
      language: "en",
      accessStatus: "PUBLIC_ACCESS",
      reliability: "HIGH", // Static factual metadata
      snippet,
    }
  ];
}
