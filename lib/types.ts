// ============================================================
// AYAM — Shared types (spec §2, §4, §31)
// ============================================================

/**
 * Evidence classification for every material statement.
 * Per spec §2 — Never present an estimate as an observed fact.
 */
export type EvidenceType =
  | "OBSERVED_FACT"       // Direct measurement, official statistic, primary-source data
  | "CALCULATED_METRIC"   // Derived from observed facts via arithmetic
  | "MODEL_ESTIMATE"      // Output of a quantitative model with stated assumptions
  | "INFERENCE"           // Logical deduction from observed facts; not directly measured
  | "HYPOTHESIS"          // Plausible but not yet supported by current evidence
  | "EXPERT_OPINION";     // Third-party judgment from a named, credible source

/**
 * Confidence level when statistical precision is not warranted.
 * Per spec §31 — Never invent numerical confidence percentages to appear precise.
 */
export type ConfidenceLevel = "HIGH" | "MODERATE" | "LOW" | "INSUFFICIENT";

/**
 * Access status of a source (per spec §4).
 */
export type SourceAccessStatus =
  | "OFFICIAL_API"
  | "LICENSED_API"
  | "PUBLIC_ACCESS"
  | "PUBLIC_CRAWL_ALLOWED"
  | "RESTRICTED"
  | "UNKNOWN";

/**
 * A single cited source backing a claim.
 */
export interface Source {
  url: string;
  title: string;
  organization?: string;           // e.g. "World Bank", "The Economic Times"
  publicationDate?: string;        // ISO date string if known
  retrievalTimestamp: string;      // ISO datetime — always set at fetch time
  geography?: string;              // e.g. "IN", "US", "global"
  language?: string;               // e.g. "en", "hi"
  accessStatus: SourceAccessStatus;
  reliability?: "HIGH" | "MODERATE" | "LOW" | "UNKNOWN";
  snippet?: string;                // Brief relevant excerpt from the source
}

/**
 * A single evidence-tagged claim in an analysis.
 */
export interface EvidenceClaim {
  text: string;                    // The factual statement
  evidenceType: EvidenceType;
  sources: Source[];
  confidence: ConfidenceLevel;
}

/**
 * The full structured result returned by the analysis engine.
 */
export interface AnalysisResult {
  question: string;                // The original user question, echoed back
  summary: string;                 // Direct answer — one clear sentence or short paragraph
  claims: EvidenceClaim[];         // Supporting evidence, each tagged
  confidence: ConfidenceLevel;     // Overall confidence across all claims
  lowDataFlag: boolean;            // true = insufficient data found; answer may be unreliable
  lowDataMessage?: string;         // Human-readable explanation when lowDataFlag is true
  isMock: boolean;                 // true = no real API key; response is stubbed
  analyzedAt: string;              // ISO timestamp of this analysis run
}

/**
 * Business profile — stored in browser localStorage.
 * All fields optional; user can skip onboarding entirely.
 * Passed into every API request to make analysis geography/industry aware.
 */
export interface BusinessProfile {
  industry?: string;         // e.g. "Food & Beverage", "Technology", "Retail"
  productCategory?: string;  // e.g. "Bakery", "SaaS", "Apparel"
  country?: string;          // ISO 2-letter code, e.g. "IN", "US", "NG"
  city?: string;             // e.g. "Mumbai", "Lagos", "Berlin"
  goal?: string;             // e.g. "Expand to a second location"
}

/**
 * The one-decision output format (spec §48).
 * Primary recommendation always shown first; evidence behind expansion.
 */
export interface DecisionOutput {
  primaryRecommendation: string;  // One clear sentence on what to consider
  whyItMatters: string;           // 2–3 sentence rationale
  whatCouldGoWrong: string;       // Top 1–2 risks, briefly stated
  cheapTestSuggestion?: string;   // A low-cost way to test the assumption (spec §35)
  confidencePlain: string;        // e.g. "Moderate confidence — based on 4 public sources"
  fullResult: AnalysisResult;     // Full evidence detail, shown behind expansion
}

/**
 * The request body for POST /api/analyze
 */
export interface AnalyzeRequest {
  question: string;
  profile?: BusinessProfile;  // Optional — injected from localStorage
}

/**
 * Possible errors from the analysis API
 */
export interface AnalyzeError {
  error: string;
  code: "EMPTY_QUESTION" | "ANALYSIS_FAILED" | "RATE_LIMITED" | "UNKNOWN";
}
