"use client";

// ============================================================
// AYAM — AnalysisResult display component
// Implements the one-decision rule layout (spec §36, §48).
// Phase 3: design-system styling, unchanged logic.
// ============================================================

import { useState } from "react";
import { DecisionOutput, EvidenceType, ConfidenceLevel } from "@/lib/types";
import Disclaimer from "@/components/Disclaimer";

interface Props {
  decision: DecisionOutput;
}

const EVIDENCE_META: Record<EvidenceType, { label: string; className: string }> = {
  OBSERVED_FACT: { label: "OBSERVED FACT", className: "badge badge-fact" },
  CALCULATED_METRIC: { label: "CALCULATED METRIC", className: "badge badge-calc" },
  MODEL_ESTIMATE: { label: "MODEL ESTIMATE", className: "badge badge-model" },
  INFERENCE: { label: "INFERENCE", className: "badge badge-inference" },
  HYPOTHESIS: { label: "HYPOTHESIS", className: "badge badge-hypothesis" },
  EXPERT_OPINION: { label: "EXPERT OPINION", className: "badge badge-opinion" },
};

const CONFIDENCE_COLOR: Record<ConfidenceLevel, string> = {
  HIGH: "var(--sage)",
  MODERATE: "var(--amber)",
  LOW: "var(--clay)",
  INSUFFICIENT: "var(--ink-faint)",
};

export default function AnalysisResultView({ decision }: Props) {
  const [showEvidence, setShowEvidence] = useState(false);
  const { fullResult } = decision;

  return (
    <section className="stack enter" style={{ marginTop: "2rem" }}>
      {fullResult.isMock && (
        <div className="note note-amber">
          <strong>Mock mode</strong> — no <code>TAVILY_API_KEY</code> is set, so these figures are
          illustrative rather than real.
        </div>
      )}

      <div className="stack-xs">
        <p className="label">The question</p>
        <h2 className="title">{fullResult.question}</h2>
      </div>

      {fullResult.lowDataFlag ? (
        <LowDataState message={fullResult.lowDataMessage} suggestion={decision.cheapTestSuggestion} />
      ) : (
        <>
          <div className="card-decision stack">
            <h3 className="display">{decision.primaryRecommendation}</h3>

            <div className="stack-xs">
              <p className="label">Why it matters</p>
              <p className="body">{decision.whyItMatters}</p>
            </div>

            <div className="stack-xs">
              <p className="label">What could go wrong</p>
              <p className="body" style={{ color: "var(--clay)" }}>
                {decision.whatCouldGoWrong}
              </p>
            </div>

            {decision.cheapTestSuggestion && (
              <div className="note note-sage">
                <strong>A cheap way to test this:</strong> {decision.cheapTestSuggestion}
              </div>
            )}

            <p
              style={{
                margin: 0,
                paddingTop: "1rem",
                borderTop: "1px solid var(--line)",
                fontSize: "0.88rem",
                color: CONFIDENCE_COLOR[fullResult.confidence],
                fontWeight: 500,
              }}
            >
              {decision.confidencePlain}
            </p>
          </div>

          {/* Evidence disclosure */}
          <button
            type="button"
            className="disclosure"
            onClick={() => setShowEvidence(!showEvidence)}
            aria-expanded={showEvidence}
          >
            <span>Supporting evidence &amp; sources</span>
            <span aria-hidden="true">{showEvidence ? "–" : "+"}</span>
          </button>

          {showEvidence && fullResult.claims.length > 0 && (
            <div className="stack-sm enter">
              {fullResult.claims.map((claim, i) => {
                const meta = EVIDENCE_META[claim.evidenceType];
                return (
                  <article key={i} className="card stack-sm">
                    <span className={meta.className}>{meta.label}</span>
                    <p className="body-ink" style={{ fontSize: "0.95rem" }}>
                      {claim.text}
                    </p>
                    {claim.sources.length > 0 && (
                      <div
                        className="stack-xs"
                        style={{ paddingTop: "0.75rem", borderTop: "1px solid var(--line)" }}
                      >
                        {claim.sources.map((src, j) => (
                          <p key={j} className="fine">
                            <a href={src.url} target="_blank" rel="noreferrer">
                              {src.title}
                            </a>
                            {src.organization && ` · ${src.organization}`}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <p className="mono-fine">Analysed {new Date(fullResult.analyzedAt).toLocaleString()}</p>

      <Disclaimer />
    </section>
  );
}

function LowDataState({ message, suggestion }: { message?: string; suggestion?: string }) {
  return (
    <div className="card stack-sm">
      <span className="badge badge-opinion">INSUFFICIENT DATA · INTEGRITY DECISION</span>
      <p className="title">No reliable answer was found for this question.</p>
      <p className="body">{message ?? "No reliable public data was found for this question."}</p>
      {suggestion && (
        <div className="note note-sage">
          <strong>A cheap way to test this:</strong> {suggestion}
        </div>
      )}
      <div className="note note-amber">
        Ayam shows &ldquo;no data&rdquo; rather than build a confident-sounding answer out of
        irrelevant sources.
      </div>
    </div>
  );
}
