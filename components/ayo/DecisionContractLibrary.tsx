"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { trackDecisionEvent } from "@/lib/analytics/decision-client";
import {
  DECISION_LESSON_THEMES,
  listDecisionContracts,
  removeDecisionContract,
  saveDecisionContract,
  type AssumptionResult,
  type ConditionResult,
  type DecisionContract,
  type DecisionOutcomeAssessment,
  type LessonTheme,
} from "@/lib/decision-contract";
import { LESSON_THEME_LABELS } from "@/lib/decision-calibration";
import { buildDecisionReviewIcs } from "@/lib/decision-reminder";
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
  assumptionResults: Record<string, AssumptionResult | "">;
  reversalThresholdResult: ConditionResult | "";
  stopConditionResult: ConditionResult | "";
  lessonThemes: LessonTheme[];
}

const ASSESSMENTS: DecisionOutcomeAssessment[] = [
  "better_than_expected",
  "as_expected",
  "worse_than_expected",
];

const ASSUMPTION_RESULTS: AssumptionResult[] = ["held", "failed", "unclear"];
const CONDITION_RESULTS: ConditionResult[] = ["triggered", "not_triggered", "unclear"];

const ASSUMPTION_RESULT_LABEL: Record<AssumptionResult, string> = {
  held: "Held",
  failed: "Failed",
  unclear: "Unclear",
};

const CONDITION_RESULT_LABEL: Record<ConditionResult, string> = {
  triggered: "Triggered",
  not_triggered: "Not triggered",
  unclear: "Unclear",
};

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
    assumptionResults: Object.fromEntries(
      contract.evidenceStatus.assumed.map((assumption) => [
        assumption,
        contract.assumptionReviews.find((review) => review.assumption === assumption)?.result ?? "",
      ]),
    ),
    reversalThresholdResult: contract.reversalThresholdResult ?? "",
    stopConditionResult: contract.stopConditionResult ?? "",
    lessonThemes: contract.lessonThemes,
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
    setContracts(stored);
    setReviews(Object.fromEntries(stored.map((contract) => [contract.id, reviewDraft(contract)])));
    trackDecisionEvent("review_hub_opened");
    if (stored.some((contract) => decisionReviewStatus(contract) === "overdue")) {
      trackDecisionEvent("overdue_reviews_presented");
    }
  }, []);

  const summary = useMemo(() => reviewSummary(contracts, today), [contracts, today]);
  const visibleContracts = useMemo(() => sortByReviewPriority(contracts, today).filter((contract) => {
    const status = decisionReviewStatus(contract, today);
    if (filter === "reviewed") return status === "reviewed";
    if (filter === "needs_review") return status !== "reviewed";
    return true;
  }), [contracts, filter, today]);

  function updateReview<Field extends keyof ReviewDraft>(id: string, field: Field, value: ReviewDraft[Field]) {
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
    const hasUnreviewedAssumptions = contract.evidenceStatus.assumed.some(
      (assumption) => !draft.assumptionResults[assumption],
    );
    if (hasUnreviewedAssumptions || !draft.reversalThresholdResult || !draft.stopConditionResult) {
      setReviewError((current) => ({
        ...current,
        [contract.id]: "Mark every recorded assumption and both decision conditions. Choose ‘Unclear’ when the outcome does not establish an answer.",
      }));
      return;
    }
    if (draft.lessonLearned.trim() && draft.lessonThemes.length === 0) {
      setReviewError((current) => ({
        ...current,
        [contract.id]: "Choose at least one lesson theme when recording a lesson.",
      }));
      return;
    }

    try {
      const saved = saveDecisionContract({
        ...contract,
        actualOutcome: draft.actualOutcome.trim(),
        outcomeAssessment: draft.outcomeAssessment,
        whatChanged: draft.whatChanged.trim() || null,
        lessonLearned: draft.lessonLearned.trim() || null,
        assumptionReviews: contract.evidenceStatus.assumed.flatMap((assumption) => {
          const result = draft.assumptionResults[assumption];
          return result ? [{ assumption, result }] : [];
        }),
        reversalThresholdResult: draft.reversalThresholdResult || null,
        stopConditionResult: draft.stopConditionResult || null,
        lessonThemes: draft.lessonThemes,
        reviewedAt: contract.reviewedAt ?? new Date().toISOString(),
      });
      const persisted = listDecisionContracts().find((item) => item.id === saved.id);
      if (
        !persisted ||
        persisted.actualOutcome !== saved.actualOutcome ||
        persisted.outcomeAssessment !== saved.outcomeAssessment ||
        persisted.assumptionReviews.length !== saved.assumptionReviews.length
      ) {
        throw new Error("This browser could not save the review. Check its storage permissions and try again.");
      }
      setContracts((current) => current.map((item) => item.id === saved.id ? saved : item));
      setSavedReview(saved.id);
      trackDecisionEvent("review_saved");
    } catch (caught) {
      setReviewError((current) => ({
        ...current,
        [contract.id]: caught instanceof Error ? caught.message : "The review could not be saved.",
      }));
    }
  }

  function downloadReminder(contract: DecisionContract) {
    const contents = buildDecisionReviewIcs({ id: contract.id, reviewDate: contract.reviewDate });
    const url = URL.createObjectURL(new Blob([contents], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ayam-decision-review-${contract.reviewDate}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    trackDecisionEvent("calendar_reminder_downloaded");
  }

  function printContracts() {
    trackDecisionEvent("print_requested");
    window.print();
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
          <button type="button" className="btn btn-ghost btn-inline no-print" onClick={printContracts}>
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
        <p className="fine"><Link href="/decisions">Open the unified timeline and calibration view →</Link></p>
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
          <article className="ayam-card decision-contract-record" id={`contract-${contract.id}`} key={contract.id}>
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

            {status !== "reviewed" && (
              <div className="decision-reminder no-print">
                <button type="button" className="btn btn-ghost btn-inline" onClick={() => downloadReminder(contract)}>
                  Download calendar reminder
                </button>
                <p className="fine">The generic calendar file contains no decision text. Your calendar provider may sync the imported reminder to its cloud.</p>
              </div>
            )}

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
              <fieldset className="decision-review-assessment">
                <legend>Which assumptions held up?</legend>
                {contract.evidenceStatus.assumed.length === 0 ? (
                  <p className="fine">No explicit assumptions were recorded in this contract.</p>
                ) : contract.evidenceStatus.assumed.map((assumption) => (
                  <div className="decision-assumption-review" key={assumption}>
                    <span>{assumption}</span>
                    <div className="row">
                      {ASSUMPTION_RESULTS.map((result) => (
                        <button
                          type="button"
                          className={draft.assumptionResults[assumption] === result ? "pill pill-active" : "pill"}
                          aria-pressed={draft.assumptionResults[assumption] === result}
                          onClick={() => updateReview(contract.id, "assumptionResults", {
                            ...draft.assumptionResults,
                            [assumption]: result,
                          })}
                          key={result}
                        >
                          {ASSUMPTION_RESULT_LABEL[result]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </fieldset>
              <div className="decision-contract-grid">
                <fieldset className="decision-review-assessment">
                  <legend>Was the reversal threshold reached?</legend>
                  <p className="fine">{contract.reversalThreshold}</p>
                  <div className="row">
                    {CONDITION_RESULTS.map((result) => (
                      <button
                        type="button"
                        className={draft.reversalThresholdResult === result ? "pill pill-active" : "pill"}
                        aria-pressed={draft.reversalThresholdResult === result}
                        onClick={() => updateReview(contract.id, "reversalThresholdResult", result)}
                        key={result}
                      >
                        {CONDITION_RESULT_LABEL[result]}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="decision-review-assessment">
                  <legend>Was the stop condition triggered?</legend>
                  <p className="fine">{contract.stopCondition}</p>
                  <div className="row">
                    {CONDITION_RESULTS.map((result) => (
                      <button
                        type="button"
                        className={draft.stopConditionResult === result ? "pill pill-active" : "pill"}
                        aria-pressed={draft.stopConditionResult === result}
                        onClick={() => updateReview(contract.id, "stopConditionResult", result)}
                        key={result}
                      >
                        {CONDITION_RESULT_LABEL[result]}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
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
              <fieldset className="decision-review-assessment">
                <legend>Lesson themes</legend>
                <p className="fine">Choose the themes yourself. AYAM does not infer them from your private notes.</p>
                <div className="row">
                  {DECISION_LESSON_THEMES.map((theme) => {
                    const selected = draft.lessonThemes.includes(theme);
                    return (
                      <button
                        type="button"
                        className={selected ? "pill pill-active" : "pill"}
                        aria-pressed={selected}
                        onClick={() => updateReview(
                          contract.id,
                          "lessonThemes",
                          selected ? draft.lessonThemes.filter((item) => item !== theme) : [...draft.lessonThemes, theme],
                        )}
                        key={theme}
                      >
                        {LESSON_THEME_LABELS[theme]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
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
