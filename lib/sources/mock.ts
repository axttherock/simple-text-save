// ============================================================
// AYAM — Mock data source (used when TAVILY_API_KEY is absent)
// Phase 0 only — allows UI/logic testing without a real API key.
// Mock responses are always clearly labeled isMock: true.
// ============================================================

import { AnalysisResult, EvidenceClaim } from "@/lib/types";

const RETRIEVAL_TS = new Date().toISOString();

/**
 * Returns a clearly-labeled mock AnalysisResult for a given question.
 * This is NOT a real answer — it exists solely so the evidence-tagging
 * UI and low-data state can be tested without API access.
 *
 * The mock always returns three evidence types so all badge styles
 * can be verified visually.
 */
export function getMockResult(question: string): AnalysisResult {
  const claims: EvidenceClaim[] = [
    {
      text: "India's retail inflation (CPI) stood at approximately 5.1% year-on-year as of mid-2024, per official government data. [MOCK — replace with real Tavily data]",
      evidenceType: "OBSERVED_FACT",
      confidence: "HIGH",
      sources: [
        {
          url: "https://mospi.gov.in/",
          title: "Consumer Price Index — Ministry of Statistics (MOCK)",
          organization: "MoSPI (India)",
          publicationDate: "2024-06-01",
          retrievalTimestamp: RETRIEVAL_TS,
          geography: "IN",
          language: "en",
          accessStatus: "PUBLIC_ACCESS",
          reliability: "HIGH",
          snippet:
            "CPI inflation for May 2024 stood at 4.75% year-on-year. [MOCK DATA]",
        },
      ],
    },
    {
      text: "At current trajectories, the SMB sector in India is forecast to grow at 11–13% annually through 2027, subject to credit availability and infrastructure improvements. [MOCK — MODEL ESTIMATE]",
      evidenceType: "MODEL_ESTIMATE",
      confidence: "MODERATE",
      sources: [
        {
          url: "https://www.worldbank.org/en/country/india",
          title: "India Economic Update — World Bank (MOCK)",
          organization: "World Bank",
          publicationDate: "2024-04-15",
          retrievalTimestamp: RETRIEVAL_TS,
          geography: "IN",
          language: "en",
          accessStatus: "PUBLIC_ACCESS",
          reliability: "HIGH",
          snippet:
            "India's GDP growth is projected at 6.6% in FY25. SMB sector estimates vary. [MOCK DATA]",
        },
      ],
    },
    {
      text: "Consumer price sensitivity in tier-2 Indian cities is likely higher than in metros, though comparative demand data for this specific category is limited. [MOCK — INFERENCE]",
      evidenceType: "INFERENCE",
      confidence: "LOW",
      sources: [],
    },
  ];

  return {
    question,
    summary:
      "⚠️ MOCK DATA — This is a test response generated because no TAVILY_API_KEY is set. Add your key to .env.local to get real sourced answers. The structure below demonstrates the evidence-tagging system.",
    claims,
    confidence: "MODERATE",
    lowDataFlag: false,
    isMock: true,
    analyzedAt: RETRIEVAL_TS,
  };
}

/**
 * Returns a mock result representing the low-data / insufficient-evidence state.
 * Used to verify acceptance criterion AC3 (spec §48 rule 4).
 */
export function getMockLowDataResult(question: string): AnalysisResult {
  return {
    question,
    summary:
      "⚠️ MOCK DATA — Insufficient data state demonstration. In production, this state fires when real sources return nothing useful.",
    claims: [],
    confidence: "INSUFFICIENT",
    lowDataFlag: true,
    lowDataMessage:
      "No reliable public data was found for this question. This may mean the topic is too niche, too local, or requires proprietary data sources not available in Phase 0. Consider testing your assumption cheaply (e.g., a landing page, a small ad campaign, or 10 customer interviews) before investing further.",
    isMock: true,
    analyzedAt: new Date().toISOString(),
  };
}
