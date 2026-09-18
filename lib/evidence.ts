// ============================================================
// AYAM — Evidence classification engine (spec §2)
//
// Converts raw search results into evidence-typed claims.
// Rule-based in Phase 0 — no ML needed.
//
// Classification logic:
//   OBSERVED_FACT    — government/central-bank/regulator domains,
//                      or Tavily score ≥ 0.85 with primary-source URL
//   EXPERT_OPINION   — reputable journalism, consulting firm research,
//                      university domains
//   MODEL_ESTIMATE   — any content containing projection/forecast language
//   INFERENCE        — useful snippet but no clear primary-source
//   HYPOTHESIS       — very low Tavily score or speculative language
// ============================================================

import { EvidenceClaim, EvidenceType, Source, ConfidenceLevel } from "@/lib/types";

// Domain sets used in heuristic classification
const GOVERNMENT_DOMAINS = [
  ".gov", ".gov.in", ".gov.uk", ".gov.au", ".gouv.fr",
  "worldbank.org", "imf.org", "oecd.org", "who.int", "un.org",
  "rbi.org.in", "sebi.gov.in", "mospi.gov.in", "data.gov.in",
  "bls.gov", "census.gov", "federalreserve.gov", "ecb.europa.eu",
];

const RESEARCH_DOMAINS = [
  ".edu", "mckinsey.com", "bcg.com", "bain.com", "deloitte.com",
  "pwc.com", "kpmg.com", "accenture.com", "gartner.com", "forrester.com",
  "idc.com", "euromonitor.com",
];

const REPUTABLE_JOURNALISM = [
  "reuters.com", "ft.com", "bloomberg.com", "economist.com",
  "wsj.com", "nytimes.com", "businessstandard.com", "livemint.com",
  "economictimes.indiatimes.com", "moneycontrol.com",
];

// Language patterns that suggest forward-looking / modelled content
const FORECAST_PATTERNS = [
  /forecast/i, /project(ed|ion)/i, /estimat/i, /expect(ed)?/i,
  /anticipated?/i, /predict(ed|ion)/i, /\bwill\b/i, /\bby 20\d\d\b/i,
  /growth rate of/i, /CAGR/i,
];

/**
 * Classify a single source + snippet into an EvidenceType.
 */
export function classifyEvidence(source: Source): EvidenceType {
  const url = source.url.toLowerCase();
  const snippet = (source.snippet ?? "").toLowerCase();

  // Government / official multilateral → OBSERVED_FACT
  if (GOVERNMENT_DOMAINS.some((d) => url.includes(d))) {
    return "OBSERVED_FACT";
  }

  // Forecast/projection language → MODEL_ESTIMATE regardless of source
  if (FORECAST_PATTERNS.some((p) => p.test(snippet) || p.test(source.title))) {
    return "MODEL_ESTIMATE";
  }

  // Research/consulting → EXPERT_OPINION
  if (
    RESEARCH_DOMAINS.some((d) => url.includes(d)) ||
    REPUTABLE_JOURNALISM.some((d) => url.includes(d))
  ) {
    return "EXPERT_OPINION";
  }

  // Reliable score but no strong category signal → INFERENCE
  if (source.reliability === "HIGH" || source.reliability === "MODERATE") {
    return "INFERENCE";
  }

  // Anything else
  return "HYPOTHESIS";
}

/**
 * Derive a confidence level for a single claim based on its sources.
 */
export function deriveConfidence(
  evidenceType: EvidenceType,
  sources: Source[]
): ConfidenceLevel {
  if (sources.length === 0) return "INSUFFICIENT";

  const highReliability = sources.filter((s) => s.reliability === "HIGH").length;
  const anyReliable = sources.some(
    (s) => s.reliability === "HIGH" || s.reliability === "MODERATE"
  );

  switch (evidenceType) {
    case "OBSERVED_FACT":
      return highReliability >= 1 ? "HIGH" : anyReliable ? "MODERATE" : "LOW";
    case "CALCULATED_METRIC":
      return anyReliable ? "MODERATE" : "LOW";
    case "MODEL_ESTIMATE":
      return anyReliable ? "MODERATE" : "LOW";
    case "EXPERT_OPINION":
      return highReliability >= 1 ? "MODERATE" : "LOW";
    case "INFERENCE":
      return "LOW";
    case "HYPOTHESIS":
      return "LOW";
    default:
      return "INSUFFICIENT";
  }
}

/**
 * Convert a list of raw sources into structured EvidenceClaims.
 * Groups sources by their classified evidence type so related claims
 * are bundled together rather than listed as 6 separate items.
 */
export function buildEvidenceClaims(
  sources: Source[],
  tavilyAnswer: string | null
): EvidenceClaim[] {
  if (sources.length === 0) return [];

  // Group sources by evidence type
  const groups = new Map<EvidenceType, Source[]>();
  for (const source of sources) {
    const type = classifyEvidence(source);
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type)!.push(source);
  }

  const claims: EvidenceClaim[] = [];

  // If Tavily produced a synthesized answer, attach it to the most authoritative group
  const priorityOrder: EvidenceType[] = [
    "OBSERVED_FACT",
    "EXPERT_OPINION",
    "MODEL_ESTIMATE",
    "INFERENCE",
    "HYPOTHESIS",
  ];

  let answerAttached = false;
  for (const type of priorityOrder) {
    const groupSources = groups.get(type);
    if (!groupSources) continue;

    const confidence = deriveConfidence(type, groupSources);

    let claimText: string;
    if (!answerAttached && tavilyAnswer) {
      claimText = tavilyAnswer;
      answerAttached = true;
    } else {
      // Build claim text from the best snippet in this group
      const bestSource = groupSources.reduce((best, s) =>
        (s.reliability === "HIGH" && best.reliability !== "HIGH") ? s : best
      );
      claimText =
        bestSource.snippet ??
        `Information retrieved from ${bestSource.organization ?? bestSource.url}.`;
    }

    claims.push({
      text: claimText,
      evidenceType: type,
      sources: groupSources,
      confidence,
    });
  }

  return claims;
}

/**
 * Overall confidence across all claims — returns the highest level present.
 */
export function overallConfidence(claims: EvidenceClaim[]): ConfidenceLevel {
  if (claims.length === 0) return "INSUFFICIENT";
  const order: ConfidenceLevel[] = ["HIGH", "MODERATE", "LOW", "INSUFFICIENT"];
  for (const level of order) {
    if (claims.some((c) => c.confidence === level)) return level;
  }
  return "INSUFFICIENT";
}
