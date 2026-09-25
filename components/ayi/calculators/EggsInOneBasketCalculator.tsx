"use client";

import { useRef, useState } from "react";

import { NumberInput } from "@/components/ayi";
import type { AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import { eggsInOneBasket } from "@/lib/ayi/eggsInOneBasket";
import type { SourcedNumber } from "@/lib/ayi/types";

interface IncomeRow {
  id: number;
  label: string;
  days: AyiNumericValue;
}

function readyNumber(value: AyiNumericValue): SourcedNumber {
  if (!isReadyNumber(value)) throw new RangeError("Add days for every income source.");
  return value;
}

export default function EggsInOneBasketCalculator() {
  const nextId = useRef(2);
  const [rows, setRows] = useState<IncomeRow[]>([{ id: 1, label: "", days: EMPTY_NUMBER }]);
  const ready =
    rows.length > 0 && rows.every((row) => row.label.trim() !== "" && isReadyNumber(row.days));
  const calculation = ready
    ? tryCalculation(() =>
        eggsInOneBasket({
          sources: rows.map((row) => ({
            label: row.label.trim(),
            daysPerWeek: readyNumber(row.days),
          })),
        }),
      )
    : { output: null, error: null };

  function updateRow(id: number, patch: Partial<IncomeRow>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function addRow() {
    if (rows.length >= 5) return;
    const id = nextId.current++;
    setRows((current) => [...current, { id, label: "", days: EMPTY_NUMBER }]);
  }

  function removeRow(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
  }

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your income sources</p>
          <h2 id="ayi-inputs-heading">Where does your money come from?</h2>
          <p>Add up to five customers, places, or selling channels.</p>
        </div>

        <div className="ayi-income-rows">
          {rows.map((row, index) => (
            <div className="ayi-income-row" key={row.id}>
              <div className="ayi-text-field">
                <label htmlFor={`ayi-income-label-${row.id}`}>Source {index + 1}</label>
                <input
                  id={`ayi-income-label-${row.id}`}
                  type="text"
                  value={row.label}
                  placeholder="e.g. Saturday market"
                  onChange={(event) => updateRow(row.id, { label: event.target.value })}
                />
              </div>
              <NumberInput
                id={`ayi-income-days-${row.id}`}
                label="Days a week"
                value={row.days.value}
                source={row.days.source}
                onChange={(days) => updateRow(row.id, { days })}
                min={0}
                max={7}
                step={0.5}
                estimate={3}
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  className="ayi-income-remove"
                  onClick={() => removeRow(row.id)}
                  aria-label={`Remove ${row.label || `source ${index + 1}`}`}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-inline"
          onClick={addRow}
          disabled={rows.length >= 5}
        >
          + Add another source
        </button>
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={
          ready
            ? rows.map((row) => ({
                label: row.label.trim(),
                value: `${readyNumber(row.days).value} days a week`,
                source: readyNumber(row.days).source,
              }))
            : []
        }
        figures={
          calculation.output
            ? calculation.output.result.shares.map((share) => ({
                label: share.label,
                value: `${Math.round(share.share * 100)}%`,
              }))
            : []
        }
        methodology="Pareto Revenue Concentration Analysis (Herfindahl single-source risk ceiling capped at 70%)"
        explanation={
          calculation.output
            ? `We added ${calculation.output.result.totalDays} selling days across all your sources. For each source, we divided its days by that total. Your largest source is ${calculation.output.result.largestSource} at about ${Math.round(calculation.output.result.largestShare * 100)}%, which shows how much you rely on that one place.`
            : undefined
        }
      />
    </div>
  );
}
