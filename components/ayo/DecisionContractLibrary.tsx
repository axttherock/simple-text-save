"use client";

import { useEffect, useMemo, useState } from "react";

import {
  listDecisionContracts,
  removeDecisionContract,
  saveDecisionContract,
  type DecisionContract,
  type DecisionOutcomeAssessment,
} from "@/lib/decision-contract";
import {
  assessmentLabel,
  decisionReviewStatus,
  reviewSummary,
  sortByReviewPriority,
  type DecisionReviewStatus,
} from "@/lib/decision-review";

type Filter = "all" | "needs_review" | "reviewed";

interface ReviewDraft {
  actualOutcome: string;
  outcomeAssessment: DecisionOutcomeAssessment | "";
  whatChanged: string;
  lessonLearned: string;
}

const ASSESSMENTS: DecisionOutcomeAssessment[] = [
  "better_than_expected",
  "as_expected",
  "worse_than_expected",
];

const STATUS_LABEL: Record<DecisionReviewStatus, string> = {
  reviewed: "Reviewed",
  overdue: "Review overdue",
  due_today: "Review today",
  due_soon: "Due soon",
  upcoming: "Upcoming",
};

function readableDate(value: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function reviewDraft(contract: DecisionContract): ReviewDraft {
  return {
    actualOutcome: contract.actualOutcome ?? "",
    outcomeAssessment: contract.outcomeAssessment ?? "",
    whatChanged: contract.whatChanged ?? "",
    lessonLearned: contract.lessonLearned ?? "",
  };
}

function sourceLabel(contract: DecisionContract): string {
  if (contract.source === "pressure_test") return "Pressure-Test";
  if (contract.source === "ayo_session") return "Ayo session";
  return "Earlier contract";
}

function EvidenceList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="decision-contract-evidence-group">
      <h4>{title}</h4>
      {items.length > 0 ? <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="fine">None recorded.</p>}
    </div>
  );
}

export default function DecisionContractLibrary() {
  const [contracts, setContracts] = useState<DecisionContract[]>([]);
  const [reviews, setReviews] = useState<Record<string, ReviewDraft>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [savedReview, setSavedReview] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<Record<string, string>>({});
  const [today] = useState(() => new Date());

  useEffect(() => {
    const stored = listDecisionContracts();
    // Browser-only localStorage data is intentionally hydrated after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContracts(stored);
    setReviews(Object.fromEntries(stored.map((contract) => [contract.id, reviewDraft(contract)])));
  }, []);

  const summary = useMemo(() => reviewSummary(contracts, today), [contracts, today]);
  const visibleContracts = useMemo(() => sortByReviewPriority(contracts, today).filter((contract) => {
    const status = decisionReviewStatus(contract, today);
    if (filter === "reviewed") return status === "reviewed";
    if (filter === "needs_review") return status !== "reviewed";
    return true;
  }), [contracts, filter, today]);

  function updateReview(id: string, field: keyof ReviewDraft, value: string) {
    setReviews((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
    setSavedReview(null);
    setReviewError((current) => ({ ...current, [id]: "" }));
  }

  function recordReview(contract: DecisionContract) {
    const draft = reviews[contract.id];
    if (!draft?.actualOutcome.trim() || !draft.outcomeAssessment) {
      setReviewError((current) => ({
        ...current,
        [contract.id]: "Add what happened and compare it with the expected outcome before saving the review.",
      }));
      return;
    }

    const saved = saveDecisionContract({
      ...contract,
      actualOutcome: draft.actualOutcome.trim(),
      outcomeAssessment: draft.outcomeAssessment,
      whatChanged: draft.whatChanged.trim() || null,
      lessonLearned: draft.lessonLearned.trim() || null,
      reviewedAt: new Date().toISOString(),
    });
    setContracts((current) => current.map((item) => item.id === saved.id ? saved : item));
    setSavedReview(saved.id);
  }

  function remove(id: string) {
    removeDecisionContract(id);
    setContracts((current) => current.filter((contract) => contract.id !== id));
    setConfirmRemove(null);
  }

  if (contracts.length === 0) {
    return (
      <div className="ayam-card decision-contract-empty">
        <p className="label">No saved contracts yet</p>
        <h2>Make the next important decision explicit.</h2>
        <p>
          Complete a meaningful Ayo conversation or the Decision Pressure-Test, then choose
          “Create Decision Contract.” Nothing is saved until you review the draft.
        </p>
      </div>
    );
  }

  return (
    <div className="decision-contract-library">
      <section className="decision-review-dashboard" aria-labelledby="review-dashboard-heading">
        <div className="decision-review-dashboard__heading">
          <div>
            <p className="label">Decision review loop</p>
            <h2 id="review-dashboard-heading">What needs your attention</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-inline no-print" onClick={() => window.print()}>
            Print / save PDF
          </button>
        </div>
        <div className="decision-review-stats">
          <div><strong>{summary.overdue}</strong><span>Overdue</span></div>
          <div><strong>{summary.dueSoon}</strong><span>Due in 7 days</span></div>
          <div><strong>{summary.reviewed}</strong><span>Reviewed</span></div>
          <div><strong>{summary.total}</strong><span>Total contracts</span></div>
        </div>
        {summary.reviewed > 0 && (
          <p className="decision-review-outcome-read">
            Outcomes so far: {summary.betterThanExpected} better than expected · {summary.asExpected} about as expected · {summary.worseThanExpected} worse than expected.
          </p>
        )}
        {summary.recurringPatterns.length > 0 && (
          <div className="decision-review-patterns">
            <strong>Patterns appearing across your decisions</strong>
            <ul>{summary.recurringPatterns.map((pattern) => <li key={pattern.label}>{pattern.label} ({pattern.count})</li>)}</ul>
            <p className="fine">Based only on repeated words in your locally saved evidence gaps—not an AI analysis.</p>
          </div>
        )}
        <div className="decision-review-filters no-print" aria-label="Filter Decision Contracts">
          {(["all", "needs_review", "reviewed"] as Filter[]).map((value) => (
            <button
              type="button"
              className={filter === value ? "pill pill-active" : "pill"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              key={value}
            >
              {value === "all" ? "All" : value === "needs_review" ? "Needs review" : "Reviewed"}
            </button>
          ))}
        </div>
      </section>

      {visibleContracts.length === 0 && (
        <div className="ayam-card decision-contract-empty"><p>No contracts match this filter.</p></div>
      )}

      {visibleContracts.map((contract) => {
        const status = decisionReviewStatus(contract, today);
        const draft = reviews[contract.id] ?? reviewDraft(contract);
        return (
          <article className="ayam-card decision-contract-record" key={contract.id}>
            <header className="decision-contract-record__header">
              <div>
                <div className="decision-contract-meta">
                  <span className={`decision-review-status decision-review-status--${status}`}>{STATUS_LABEL[status]}</span>
                  <span className="fine">{sourceLabel(contract)}</span>
                </div>
                <p className="label">Review {readableDate(contract.reviewDate)}</p>
                <h2>{contract.recommendedAction}</h2>
              </div>
              <span className="badge badge-assumption">
                {contract.reversibilityScore}/10 · {contract.reversibilityLabel}
              </span>
            </header>

            <div className="decision-contract-highlight">
              <strong>Strongest evidence</strong>
              <p>{contract.strongestEvidence}</p>
            </div>

            <details className="ayo-details">
              <summary>Evidence status</summary>
              <div className="decision-contract-evidence-grid">
                <EvidenceList title="Known" items={contract.evidenceStatus.known} />
                <EvidenceList title="Assumed" items={contract.evidenceStatus.assumed} />
                <EvidenceList title="Missing" items={contract.evidenceStatus.missing} />
                <EvidenceList title="Needs verification" items={contract.evidenceStatus.needsVerification} />
              </div>
            </details>

            <div className="decision-contract-grid decision-contract-grid--three">
              <div><h3>Downside</h3><p>{contract.scenarios.downside}</p></div>
              <div><h3>Base</h3><p>{contract.scenarios.base}</p></div>
              <div><h3>Upside</h3><p>{contract.scenarios.upside}</p></div>
            </div>

            <dl className="decision-contract-details">
              <div><dt>Reverse the decision if</dt><dd>{contract.reversalThreshold}</dd></div>
              <div><dt>Smallest safe experiment</dt><dd>{contract.smallestSafeExperiment}</dd></div>
              <div><dt>Stop condition</dt><dd>{contract.stopCondition}</dd></div>
              <div><dt>Expected outcome</dt><dd>{contract.expectedOutcome}</dd></div>
            </dl>

            <section className="decision-contract-review" aria-labelledby={`review-${contract.id}`}>
              <div>
                <p className="label">Expected versus actual</p>
                <h3 id={`review-${contract.id}`}>Review this decision</h3>
              </div>
              <label className="decision-contract-field">
                <span>What actually happened?</span>
                <textarea
                  required
                  rows={3}
                  value={draft.actualOutcome}
                  onChange={(event) => updateReview(contract.id, "actualOutcome", event.target.value)}
                  placeholder="Describe the observable result…"
                />
              </label>
              <fieldset className="decision-review-assessment">
                <legend>Compared with what you expected</legend>
                <div className="row">
                  {ASSESSMENTS.map((assessment) => (
                    <button
                      type="button"
                      className={draft.outcomeAssessment === assessment ? "pill pill-active" : "pill"}
                      aria-pressed={draft.outcomeAssessment === assessment}
                      onClick={() => updateReview(contract.id, "outcomeAssessment", assessment)}
                      key={assessment}
                    >
                      {assessmentLabel(assessment)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="decision-contract-grid">
                <label className="decision-contract-field">
                  <span>What changed after the decision?</span>
                  <textarea rows={3} value={draft.whatChanged} onChange={(event) => updateReview(contract.id, "whatChanged", event.target.value)} placeholder="New facts, market changes, execution differences…" />
                </label>
                <label className="decision-contract-field">
                  <span>What will you remember next time?</span>
                  <textarea rows={3} value={draft.lessonLearned} onChange={(event) => updateReview(contract.id, "lessonLearned", event.target.value)} placeholder="A short, reusable lesson…" />
                </label>
              </div>
              {reviewError[contract.id] && <div className="note note-clay" role="alert">{reviewError[contract.id]}</div>}
              {savedReview === contract.id ? (
                <div className="note note-sage" role="status">Review saved only in this browser.</div>
              ) : (
                <button type="button" className="btn btn-primary btn-inline no-print" onClick={() => recordReview(contract)}>
                  {status === "reviewed" ? "Update review" : "Save review"}
                </button>
              )}
            </section>

            <footer className="decision-contract-record__footer no-print">
              <span className="fine">Created {new Date(contract.createdAt).toLocaleDateString()}</span>
              {confirmRemove === contract.id ? (
                <span className="row">
                  <span className="fine">Remove this local record?</span>
                  <button type="button" className="btn-link" onClick={() => remove(contract.id)}>Yes, remove</button>
                  <button type="button" className="btn-link" onClick={() => setConfirmRemove(null)}>Keep it</button>
                </span>
              ) : (
                <button type="button" className="btn-link" onClick={() => setConfirmRemove(contract.id)}>Remove</button>
              )}
            </footer>
          </article>
        );
      })}
    </div>
  );
}
