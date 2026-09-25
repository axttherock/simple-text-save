"use client";

// ============================================================
// AYAM — Phase 5: the decision journal
//
// Retention without pestering: a quiet list of what you asked,
// what Ayam suggested, and space to record what actually
// happened. All local to this browser.
// ============================================================

import { useState } from "react";
import {
  ActionTaken,
  JournalEntry,
  LearningSummary,
  Outcome,
  learningSummary,
} from "@/lib/journal";

interface Props {
  entries: JournalEntry[];
  onRecordOutcome: (id: string, action: ActionTaken, result?: Outcome, note?: string) => void;
  onSnooze: (id: string) => void;
  onClear: () => void;
}

const ACTION_LABEL: Record<ActionTaken, string> = {
  acted: "I went ahead with it",
  did_not_act: "I decided against it",
  still_deciding: "Still deciding",
};

const RESULT_LABEL: Record<Outcome, string> = {
  worked: "It worked out",
  did_not_work: "It didn't work out",
  too_early: "Too early to tell",
};

export default function DecisionJournal({ entries, onRecordOutcome, onSnooze, onClear }: Props) {
  const [open, setOpen] = useState(false);

  if (entries.length === 0) return null;

  const summary: LearningSummary = learningSummary(entries);

  return (
    <section className="stack-sm" style={{ marginTop: "2.5rem" }}>
      <button
        type="button"
        className="disclosure"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span>
          Your decision journal · {entries.length} {entries.length === 1 ? "question" : "questions"}
        </span>
        <span aria-hidden="true">{open ? "–" : "+"}</span>
      </button>

      {open && (
        <div className="stack-sm enter">
          {summary.plainRead && <div className="note note-sage">{summary.plainRead}</div>}

          {entries.map((entry) => (
            <JournalCard
              key={entry.id}
              entry={entry}
              onRecordOutcome={onRecordOutcome}
              onSnooze={onSnooze}
            />
          ))}

          <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
            <span className="mono-fine">Stored in this browser only · never uploaded</span>
            <button type="button" className="btn btn-quiet btn-inline" onClick={onClear}>
              Delete journal
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function JournalCard({
  entry,
  onRecordOutcome,
  onSnooze,
}: {
  entry: JournalEntry;
  onRecordOutcome: Props["onRecordOutcome"];
  onSnooze: Props["onSnooze"];
}) {
  const [action, setAction] = useState<ActionTaken | "">("");
  const [result, setResult] = useState<Outcome | "">("");
  const [note, setNote] = useState("");

  // This timestamp decides whether a persisted follow-up is already due at render time.
  // eslint-disable-next-line react-hooks/purity
  const due = !entry.outcome && new Date(entry.followUpAt).getTime() <= Date.now();

  return (
    <article className="card stack-xs">
      <p className="mono-fine" style={{ margin: 0 }}>
        {new Date(entry.createdAt).toLocaleDateString()} · {entry.confidence.toLowerCase()} confidence
        {entry.isMock ? " · practice data" : ""}
      </p>
      <p className="body-ink" style={{ fontWeight: 500 }}>
        {entry.question}
      </p>
      <p className="body" style={{ fontSize: "0.92rem" }}>
        {entry.recommendation}
      </p>

      {entry.outcome ? (
        <p className="note note-sage" style={{ marginTop: "0.5rem" }}>
          <strong>{ACTION_LABEL[entry.outcome.action]}</strong>
          {entry.outcome.result ? ` — ${RESULT_LABEL[entry.outcome.result]}.` : "."}
          {entry.outcome.note ? ` ${entry.outcome.note}` : ""}
        </p>
      ) : (
        <div className="stack-xs" style={{ marginTop: "0.5rem" }}>
          <p className="label" style={{ margin: 0 }}>
            {due ? "What happened in the end?" : "Record what happened (whenever you know)"}
          </p>

          <div className="row" style={{ flexWrap: "wrap", gap: "0.4rem" }}>
            {(Object.keys(ACTION_LABEL) as ActionTaken[]).map((a) => (
              <button
                key={a}
                type="button"
                className={action === a ? "pill pill-active" : "pill"}
                onClick={() => setAction(a)}
              >
                {ACTION_LABEL[a]}
              </button>
            ))}
          </div>

          {action === "acted" && (
            <div className="row" style={{ flexWrap: "wrap", gap: "0.4rem" }}>
              {(Object.keys(RESULT_LABEL) as Outcome[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={result === r ? "pill pill-active" : "pill"}
                  onClick={() => setResult(r)}
                >
                  {RESULT_LABEL[r]}
                </button>
              ))}
            </div>
          )}

          {action && (
            <>
              <textarea
                rows={2}
                value={note}
                placeholder="Anything worth remembering next time (optional)"
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-inline"
                  onClick={() =>
                    onRecordOutcome(
                      entry.id,
                      action,
                      action === "acted" && result ? result : undefined,
                      note.trim() || undefined,
                    )
                  }
                >
                  Save
                </button>
                {due && (
                  <button
                    type="button"
                    className="btn btn-quiet btn-inline"
                    onClick={() => onSnooze(entry.id)}
                  >
                    Ask me later
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}
