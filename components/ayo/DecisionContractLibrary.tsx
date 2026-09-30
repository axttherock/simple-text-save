"use client";

import { useEffect, useState } from "react";

import {
  listDecisionContracts,
  removeDecisionContract,
  saveDecisionContract,
  type DecisionContract,
} from "@/lib/decision-contract";

function readableDate(value: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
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
  const [outcomes, setOutcomes] = useState<Record<string, string>>({});
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  useEffect(() => {
    const stored = listDecisionContracts();
    // Browser-only localStorage data is intentionally hydrated after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContracts(stored);
    setOutcomes(Object.fromEntries(stored.map((contract) => [contract.id, contract.actualOutcome ?? ""])));
  }, []);

  function recordOutcome(contract: DecisionContract) {
    const saved = saveDecisionContract({
      ...contract,
      actualOutcome: outcomes[contract.id]?.trim() || null,
    });
    setContracts((current) => current.map((item) => item.id === saved.id ? saved : item));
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
      {contracts.map((contract) => (
        <article className="ayam-card decision-contract-record" key={contract.id}>
          <header className="decision-contract-record__header">
            <div>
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

          <div className="decision-contract-outcome">
            <label className="decision-contract-field">
              <span>What actually happened?</span>
              <textarea
                rows={3}
                value={outcomes[contract.id] ?? ""}
                onChange={(event) => setOutcomes((current) => ({ ...current, [contract.id]: event.target.value }))}
                placeholder="Add the real outcome after the review date…"
              />
            </label>
            <button type="button" className="btn btn-ghost btn-inline" onClick={() => recordOutcome(contract)}>
              Save outcome
            </button>
          </div>

          <footer className="decision-contract-record__footer">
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
      ))}
    </div>
  );
}
