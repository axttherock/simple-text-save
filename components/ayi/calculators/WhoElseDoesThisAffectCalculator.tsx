"use client";

import { useState } from "react";

import { LiveResult, tryCalculation } from "@/components/ayi/calculators/shared";
import {
  whoElseDoesThisAffect,
  type AffectedGroup,
} from "@/lib/ayi/whoElseDoesThisAffect";

const INITIAL_GROUPS: AffectedGroup[] = [
  { id: "employees", label: "My employees", checked: false, source: "user" },
  { id: "suppliers", label: "My suppliers", checked: false, source: "user" },
  { id: "rules", label: "My landlord, permits, or local rules", checked: false, source: "user" },
  { id: "family", label: "My family", checked: false, source: "user" },
  { id: "customers", label: "My regular customers", checked: false, source: "user" },
  { id: "insurance", label: "My insurance", checked: false, source: "user" },
  { id: "taxes", label: "Taxes or business registration", checked: false, source: "user" },
];

const GROUP_HELP: Record<string, string> = {
  employees: "More hours, a new hire, or less work?",
  suppliers: "A bigger or smaller order than usual?",
  rules: "Any permission, lease, or local-rule change?",
  family: "Shared account or shared time?",
  customers: "A price change or less availability?",
  insurance: "Does this change what you need covered?",
  taxes: "Does this change what you owe or need to register for?",
};

export default function WhoElseDoesThisAffectCalculator() {
  const [groups, setGroups] = useState<AffectedGroup[]>(INITIAL_GROUPS);
  const calculation = tryCalculation(() => whoElseDoesThisAffect({ groups }));

  function toggle(id: string) {
    setGroups((current) =>
      current.map((group) => (group.id === id ? { ...group, checked: !group.checked } : group)),
    );
  }

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your checklist</p>
          <h2 id="ayi-inputs-heading">Who have you already thought about?</h2>
          <p>Tick a box once you have considered how your decision could affect that group.</p>
        </div>

        <fieldset className="ayi-checklist">
          <legend className="ayi-sr-only">People and obligations affected</legend>
          {groups.map((group) => (
            <label className="ayi-check-row" key={group.id}>
              <input type="checkbox" checked={group.checked} onChange={() => toggle(group.id)} />
              <span>
                <strong>{group.label}</strong>
                <small>{GROUP_HELP[group.id]}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={groups.map((group) => ({
          label: group.label,
          value: group.checked ? "Considered" : "Not checked yet",
          source: group.source,
        }))}
        figures={[
          {
            label: "Groups considered",
            value: `${calculation.output?.result.checkedCount ?? 0} of ${groups.length}`,
          },
        ]}
        methodology="Stakeholder Impact Matrix (systemic 2nd-order risk mapping across employees, clients & suppliers)"
        explanation={
          calculation.output
            ? `You have checked ${calculation.output.result.checkedCount} of ${calculation.output.result.totalCount} groups. Ayi keeps the checked and unchecked groups separate so you can see who you have already considered and who may still be affected before you decide.`
            : undefined
        }
      />
    </div>
  );
}
