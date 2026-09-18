"use client";

// ============================================================
// AYAM — Phase 5: post-answer feedback
// One quiet question, no nagging. Stored locally.
// ============================================================

import { Feedback } from "@/lib/journal";

interface Props {
  value?: Feedback;
  onChange: (feedback: Feedback) => void;
}

export default function FeedbackRow({ value, onChange }: Props) {
  if (value) {
    return (
      <p className="fine" style={{ marginTop: "1.25rem" }}>
        {value === "helpful"
          ? "Thanks — noted. It helps Ayam show you how its advice has held up."
          : "Noted. Say what happened later and Ayam will keep score honestly."}
      </p>
    );
  }

  return (
    <div className="feedback-row" style={{ marginTop: "1.25rem" }}>
      <span className="label" style={{ margin: 0 }}>
        Was this useful?
      </span>
      <button type="button" className="btn btn-quiet btn-inline" onClick={() => onChange("helpful")}>
        Yes
      </button>
      <button
        type="button"
        className="btn btn-quiet btn-inline"
        onClick={() => onChange("not_helpful")}
      >
        Not really
      </button>
    </div>
  );
}
