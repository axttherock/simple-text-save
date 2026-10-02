"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { trackDecisionEvent } from "@/lib/analytics/decision-client";
import { requestAyoDecisionContract } from "@/lib/advisor/client";
import {
  reversibilityLabel,
  type DecisionContractDraft,
} from "@/lib/advisor/decision-contract";
import {
  createDecisionContract,
  listDecisionContracts,
  saveDecisionContract,
} from "@/lib/decision-contract";
import type { DecisionContractSource } from "@/lib/decision-contract";

interface Props {
  context: string;
  sourceLabel: string;
  source: Exclude<DecisionContractSource, "legacy">;
}

type ListField = keyof DecisionContractDraft["evidenceStatus"];
type ScenarioField = keyof DecisionContractDraft["scenarios"];

const STATUS_FIELDS: Array<{ key: ListField; label: string; help: string }> = [
  { key: "known", label: "Known", help: "Facts, calculations, or user-provided information" },
  { key: "assumed", label: "Assumed", help: "Beliefs the recommendation currently relies on" },
  { key: "missing", label: "Missing", help: "Important information the session did not establish" },
  { key: "needsVerification", label: "Needs verification", help: "What should be checked first" },
];

function lines(value: string): string[] {
  return value.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 6);
}

export default function DecisionContractGenerator({ context, sourceLabel, source }: Props) {
  const [draft, setDraft] = useState<DecisionContractDraft | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    if (generating) return;
    setGenerating(true);
    setSavedId(null);
    setError(null);
    try {
      setDraft(await requestAyoDecisionContract(context.slice(0, 16_000)));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Ayo could not create the Decision Contract. Your session is still visible above.",
      );
    } finally {
      setGenerating(false);
    }
  }

  function updateText(field: keyof Omit<DecisionContractDraft, "evidenceStatus" | "scenarios" | "reversibilityScore">, value: string) {
    setDraft((current) => current ? { ...current, [field]: value } : current);
  }

  function updateStatus(field: ListField, value: string) {
    setDraft((current) => current ? {
      ...current,
      evidenceStatus: { ...current.evidenceStatus, [field]: lines(value) },
    } : current);
  }

  function updateScenario(field: ScenarioField, value: string) {
    setDraft((current) => current ? {
      ...current,
      scenarios: { ...current.scenarios, [field]: value },
    } : current);
  }

  function updateScore(value: number) {
    setDraft((current) => current ? {
      ...current,
      reversibilityScore: value,
      reversibilityLabel: reversibilityLabel(value),
    } : current);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || saving) return;
    setSaving(true);
    setError(null);
    try {
      const created = createDecisionContract({ ...draft, source });
      saveDecisionContract(created);
      if (!listDecisionContracts().some((contract) => contract.id === created.id)) {
        throw new Error("This browser could not save the contract. Check its storage permissions and try again.");
      }
      setSavedId(created.id);
      trackDecisionEvent("contract_saved");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The Decision Contract could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (!draft) {
    return (
      <div className="decision-contract-cta">
        <div>
          <p className="label">Decision assurance</p>
          <strong>Turn this into a Decision Contract</strong>
          <p>
            Ayo will make the recommendation, evidence gaps, reversal point, experiment, and review
            date explicit. You review everything before it is saved in this browser.
          </p>
          <p className="fine">
            This sends the completed {sourceLabel} context to Ayo&apos;s configured AI provider once more.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-inline" onClick={() => void generate()} disabled={generating}>
          {generating ? "Drafting contract…" : "Create Decision Contract"}
        </button>
        {error && <div className="note note-clay" role="alert">{error}</div>}
      </div>
    );
  }

  return (
    <form className="decision-contract-editor" onSubmit={save}>
      <div className="decision-contract-editor__heading">
        <div>
          <p className="label">Draft Decision Contract</p>
          <h3>Review before saving</h3>
          <p>Nothing is saved until you confirm. Edit anything that Ayo misunderstood.</p>
        </div>
        <button type="button" className="btn-link" onClick={() => void generate()} disabled={generating}>
          {generating ? "Regenerating…" : "Regenerate"}
        </button>
      </div>

      <label className="decision-contract-field">
        <span>Recommended action</span>
        <textarea required rows={3} value={draft.recommendedAction} onChange={(event) => updateText("recommendedAction", event.target.value)} />
      </label>
      <label className="decision-contract-field">
        <span>Strongest evidence</span>
        <textarea required rows={3} value={draft.strongestEvidence} onChange={(event) => updateText("strongestEvidence", event.target.value)} />
      </label>

      <fieldset className="decision-contract-fieldset">
        <legend>Evidence status</legend>
        <p className="fine">One item per line. Leave a category empty when the session did not support an item.</p>
        <div className="decision-contract-grid">
          {STATUS_FIELDS.map((field) => (
            <label className="decision-contract-field" key={field.key}>
              <span>{field.label}</span>
              <small>{field.help}</small>
              <textarea rows={4} value={draft.evidenceStatus[field.key].join("\n")} onChange={(event) => updateStatus(field.key, event.target.value)} />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="decision-contract-field">
        <span>Reversal threshold</span>
        <textarea required rows={2} value={draft.reversalThreshold} onChange={(event) => updateText("reversalThreshold", event.target.value)} />
      </label>

      <fieldset className="decision-contract-fieldset">
        <legend>Scenarios</legend>
        <div className="decision-contract-grid decision-contract-grid--three">
          {(["downside", "base", "upside"] as ScenarioField[]).map((field) => (
            <label className="decision-contract-field" key={field}>
              <span>{field[0].toUpperCase() + field.slice(1)}</span>
              <textarea required rows={4} value={draft.scenarios[field]} onChange={(event) => updateScenario(field, event.target.value)} />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="decision-contract-field decision-contract-score">
        <span>Reversibility: {draft.reversibilityScore}/10 · {draft.reversibilityLabel}</span>
        <input type="range" min={1} max={10} step={1} value={draft.reversibilityScore} onChange={(event) => updateScore(Number(event.target.value))} />
        <small>1 = hard to undo · 10 = easy to undo</small>
      </label>

      <div className="decision-contract-grid">
        <label className="decision-contract-field">
          <span>Smallest safe experiment</span>
          <textarea required rows={4} value={draft.smallestSafeExperiment} onChange={(event) => updateText("smallestSafeExperiment", event.target.value)} />
        </label>
        <label className="decision-contract-field">
          <span>Stop condition</span>
          <textarea required rows={4} value={draft.stopCondition} onChange={(event) => updateText("stopCondition", event.target.value)} />
        </label>
      </div>

      <div className="decision-contract-grid">
        <label className="decision-contract-field">
          <span>Review date</span>
          <input required type="date" value={draft.reviewDate} onChange={(event) => updateText("reviewDate", event.target.value)} />
        </label>
        <label className="decision-contract-field">
          <span>Expected outcome</span>
          <textarea required rows={3} value={draft.expectedOutcome} onChange={(event) => updateText("expectedOutcome", event.target.value)} />
        </label>
      </div>

      {error && <div className="note note-clay" role="alert">{error}</div>}
      {savedId ? (
        <div className="note note-sage" role="status">
          Saved only in this browser. <Link href="/ayo/decision-contracts">Open saved Decision Contracts →</Link>
        </div>
      ) : (
        <button type="submit" className="btn btn-primary btn-inline" disabled={saving}>
          {saving ? "Saving…" : "Save Decision Contract"}
        </button>
      )}
    </form>
  );
}
