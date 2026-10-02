"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { trackDecisionEvent } from "@/lib/analytics/decision-client";
import { calibrationSummary, LESSON_THEME_LABELS, type DecisionCalibrationSummary } from "@/lib/decision-calibration";
import { listDecisionContracts } from "@/lib/decision-contract";
import { buildDecisionTimeline, type DecisionTimelineItem, type TimelineStatus } from "@/lib/decision-timeline";
import { listEntries } from "@/lib/journal";

const STATUS_LABEL: Record<TimelineStatus, string> = {
  overdue: "Overdue",
  due_today: "Due today",
  due_soon: "Due soon",
  upcoming: "Upcoming",
  reviewed: "Reviewed",
  journal_due: "Follow-up due",
  journal_open: "Open",
  journal_recorded: "Outcome recorded",
};

function readableDate(value: string, dateOnly = false): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    ...(dateOnly ? { timeZone: "UTC" } : {}),
  }).format(new Date(value));
}

function Calibration({ summary }: { summary: DecisionCalibrationSummary }) {
  if (summary.reviewed === 0) {
    return (
      <section className="ayam-card decision-calibration-empty">
        <p className="label">Calibration begins after your first review</p>
        <h2>Decisions improve when outcomes come back.</h2>
        <p>Record an actual outcome in a Decision Contract to compare assumptions, thresholds, and reversibility without sending anything to AI.</p>
      </section>
    );
  }

  return (
    <section className="ayam-card decision-calibration" aria-labelledby="calibration-heading">
      <p className="label">Local calibration</p>
      <h2 id="calibration-heading">What your completed decisions are teaching you</h2>
      <p className="fine">Calculated only from reviews stored in this browser. These are counts, not predictions or success scores.</p>

      <div className="decision-calibration-stats">
        <div><strong>{summary.assumptions.failed}</strong><span>Assumptions failed</span></div>
        <div><strong>{summary.reversalThresholds.triggered}</strong><span>Reversal thresholds reached</span></div>
        <div><strong>{summary.stopConditions.triggered}</strong><span>Stop conditions triggered</span></div>
        <div><strong>{summary.medianDaysToFirstReview ?? "—"}</strong><span>Median days to first review</span></div>
      </div>

      <div className="decision-calibration-grid">
        <div>
          <h3>Outcomes by reversibility</h3>
          {(["hard", "partial", "easy"] as const).map((band) => {
            const outcome = summary.outcomesByReversibility[band];
            return (
              <p key={band}>
                <strong>{band === "hard" ? "Hard to undo" : band === "partial" ? "Partly reversible" : "Easy to undo"}:</strong>{" "}
                {outcome.reviewed === 0
                  ? "No reviewed decisions"
                  : `${outcome.betterThanExpected} better · ${outcome.asExpected} as expected · ${outcome.worseThanExpected} worse`}
              </p>
            );
          })}
        </div>
        <div>
          <h3>Review timing</h3>
          <p>{summary.reviewedOnOrBeforePlan} on or before plan · {summary.reviewedLate} late</p>
          <p>Median schedule difference: {summary.medianScheduleVarianceDays === null ? "Not enough data" : `${summary.medianScheduleVarianceDays} days`}</p>
        </div>
      </div>

      {summary.failedAssumptions.length > 0 && (
        <div className="decision-calibration-list">
          <h3>Assumptions that failed</h3>
          <ul>{summary.failedAssumptions.map((item) => <li key={item.assumption}>{item.assumption}{item.count > 1 ? ` (${item.count} decisions)` : ""}</li>)}</ul>
        </div>
      )}
      {summary.repeatedLessonThemes.length > 0 && (
        <div className="decision-calibration-list">
          <h3>Lessons repeating across decisions</h3>
          <ul>{summary.repeatedLessonThemes.map((item) => <li key={item.theme}>{LESSON_THEME_LABELS[item.theme]} ({item.count})</li>)}</ul>
        </div>
      )}
    </section>
  );
}

export default function DecisionTimeline() {
  const [items, setItems] = useState<DecisionTimelineItem[]>([]);
  const [summary, setSummary] = useState<DecisionCalibrationSummary | null>(null);

  useEffect(() => {
    const contracts = listDecisionContracts();
    const journal = listEntries();
    // Browser-local stores are intentionally hydrated after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(buildDecisionTimeline(journal, contracts));
    setSummary(calibrationSummary(contracts));
    trackDecisionEvent("timeline_opened");
  }, []);

  if (!summary) return <div className="ayam-card"><p>Loading your local decision record…</p></div>;

  return (
    <div className="decision-timeline-layout">
      <Calibration summary={summary} />
      <section className="decision-timeline" aria-labelledby="timeline-heading">
        <div className="decision-timeline__heading">
          <div>
            <p className="label">Unified local record</p>
            <h2 id="timeline-heading">Your decision timeline</h2>
          </div>
          <span className="mono-fine">{items.length} saved locally</span>
        </div>
        {items.length === 0 ? (
          <div className="ayam-card decision-contract-empty">
            <h3>No saved decisions yet.</h3>
            <p>Talk through a significant choice with Ayo, then save its Decision Contract.</p>
            <Link className="btn btn-primary btn-inline" href="/meet-ayo">Meet Ayo</Link>
          </div>
        ) : items.map((item) => (
          <article className="ayam-card decision-timeline-item" key={item.key}>
            <div className="decision-timeline-item__meta">
              <span className={`decision-review-status decision-review-status--${item.status}`}>{STATUS_LABEL[item.status]}</span>
              <span className="fine">{item.kind === "contract" ? "Decision Contract" : "Legacy decision journal"}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <div className="decision-timeline-item__footer">
              <span className="fine">Review {readableDate(item.reviewAt, item.kind === "contract")}</span>
              {item.kind === "contract" ? (
                <Link href={`/ayo/decision-contracts#contract-${item.id}`}>Open contract →</Link>
              ) : (
                <span className="fine">{item.confidence.toLowerCase()} confidence · preserved from the earlier journal</span>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
