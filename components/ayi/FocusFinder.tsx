"use client";

import { useEffect, useMemo, useState } from "react";

import { useAyiUsageAnalytics } from "@/components/ayi/AyiUsageAnalytics";
import {
  AyiDisclosure,
  NumberField,
  ResultBand,
} from "@/components/shared/CalculatorPrimitives";
import {
  calculateFocusFinder,
  type FocusLine,
} from "@/lib/ayi/focusFinder";

const initialLines: FocusLine[] = [1, 2, 3].map((number) => ({
  id: `focus-line-${number}`,
  name: "",
  revenue: 0,
}));

export default function FocusFinder() {
  const [lines, setLines] = useState<FocusLine[]>(initialLines);
  const { markCompleted } = useAyiUsageAnalytics();
  const result = useMemo(() => calculateFocusFinder(lines), [lines]);

  useEffect(() => {
    if (result) markCompleted();
  }, [markCompleted, result]);

  const updateLine = (id: string, patch: Partial<FocusLine>) => {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  return (
    <div className="ayam-tool">
      <div className="ayam-card">
        <p className="ayam-tool__eyebrow">Your numbers</p>
        <h2>Enter each customer or product line</h2>
        <p className="fine">
          Use the same period for every line—annual revenue is easiest, but monthly also works.
        </p>

        <div className="ayam-focus-rows">
          {lines.map((line, index) => (
            <div key={line.id} className="ayam-focus-row">
              <label className="sr-only" htmlFor={`${line.id}-name`}>
                Customer or product {index + 1}
              </label>
              <input
                id={`${line.id}-name`}
                className="ayam-focus-row__name"
                placeholder={`Customer or product ${index + 1}`}
                value={line.name}
                onChange={(event) => updateLine(line.id, { name: event.target.value })}
              />
              <NumberField
                id={`${line.id}-revenue`}
                label={`Revenue for ${line.name || `line ${index + 1}`}`}
                prefix="$"
                value={line.revenue || ""}
                onChange={(value) =>
                  updateLine(line.id, { revenue: typeof value === "number" ? value : 0 })
                }
                placeholder="Revenue"
              />
              {lines.length > 2 && (
                <button
                  type="button"
                  className="ayam-focus-row__remove"
                  aria-label={`Remove ${line.name || `line ${index + 1}`}`}
                  onClick={() =>
                    setLines((current) => current.filter((item) => item.id !== line.id))
                  }
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="ayam-tool__add"
          onClick={() =>
            setLines((current) => [
              ...current,
              { id: crypto.randomUUID(), name: "", revenue: 0 },
            ])
          }
        >
          + Add another line
        </button>
      </div>

      {result && (
        <div className="ayam-card" aria-live="polite">
          <ResultBand tone={result.isConcentrated ? "good" : "caution"}>
            {result.isConcentrated ? (
              <>
                Your <strong>{result.topSliceLineLabel}</strong> lines drive{" "}
                <strong>{Math.round(result.topSliceShare * 100)}%</strong> of the revenue entered.
              </>
            ) : (
              <>
                Revenue is fairly evenly spread. There is no obvious small group to double down on
                yet.
              </>
            )}
          </ResultBand>

          <div className="ayam-focus-bars">
            {result.rows.map((row) => (
              <div key={row.id} className="ayam-focus-bar">
                <span className="ayam-focus-bar__name">{row.name || "Untitled"}</span>
                <div className="ayam-focus-bar__track" aria-hidden="true">
                  <div
                    className={`ayam-focus-bar__fill ${row.inTopSlice ? "is-top" : ""}`}
                    style={{ width: `${Math.max(row.share * 100, 2)}%` }}
                  />
                </div>
                <span className="ayam-focus-bar__pct">{Math.round(row.share * 100)}%</span>
              </div>
            ))}
          </div>

          <AyiDisclosure>
            <p>
              Ayi sorted the positive revenue lines from largest to smallest, then found the
              smallest leading group that accounts for roughly 80% of the total entered.
            </p>
            <p>
              This is the 80/20 principle used as a focus prompt—not proof that smaller customers
              or products should be dropped.
            </p>
          </AyiDisclosure>
        </div>
      )}
    </div>
  );
}
