"use client";

import { useEffect, useMemo, useState } from "react";

import { useAyiUsageAnalytics } from "@/components/ayi/AyiUsageAnalytics";
import {
  AnimatedNumber,
  AyiDisclosure,
  NumberField,
  ResultBand,
} from "@/components/shared/CalculatorPrimitives";
import {
  calculateValuation,
  type ValuationSector,
} from "@/lib/ayi/valuationEstimator";
import type { ValuationDataset } from "@/lib/valuation/types";

interface ValuationEstimatorProps {
  dataset: ValuationDataset;
}

export default function ValuationEstimator({ dataset }: ValuationEstimatorProps) {
  const [sector, setSector] = useState<ValuationSector>("professional_services");
  const [annualRevenue, setAnnualRevenue] = useState<number | "">("");
  const [annualEbitda, setAnnualEbitda] = useState<number | "">("");
  const [yearsInOperation, setYearsInOperation] = useState<number | "">("");
  const { markCompleted } = useAyiUsageAnalytics();

  const result = useMemo(() => {
    if (annualRevenue === "" || annualRevenue <= 0) return null;
    return calculateValuation({
      sector,
      annualRevenue,
      annualEbitda: annualEbitda === "" ? 0 : annualEbitda,
      yearsInOperation: yearsInOperation === "" ? 5 : yearsInOperation,
    }, dataset);
  }, [annualEbitda, annualRevenue, dataset, sector, yearsInOperation]);

  useEffect(() => {
    if (result) markCompleted();
  }, [markCompleted, result]);

  return (
    <div className="ayam-tool">
      <div className="ayam-card">
        <p className="ayam-tool__eyebrow">Your numbers</p>
        <h2>Tell Ayi about your business</h2>

        <div className="ayam-field">
          <label className="ayam-field__label" htmlFor="ayi-valuation-sector">
            What sector are you in?
          </label>
          <select
            id="ayi-valuation-sector"
            className="ayam-field__select"
            value={sector}
            onChange={(event) => setSector(event.target.value as ValuationSector)}
          >
            {Object.entries(dataset.sectors).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
        </div>

        <NumberField
          id="ayi-valuation-revenue"
          label="Annual revenue"
          prefix="$"
          value={annualRevenue}
          onChange={setAnnualRevenue}
          placeholder="e.g. 250000"
        />
        <NumberField
          id="ayi-valuation-ebitda"
          label="Annual EBITDA"
          prefix="$"
          value={annualEbitda}
          onChange={setAnnualEbitda}
          placeholder="e.g. 60000"
        />
        <NumberField
          id="ayi-valuation-years"
          label="Years in operation"
          value={yearsInOperation}
          onChange={setYearsInOperation}
          suffix="years"
          placeholder="e.g. 4"
        />
      </div>

      {result && (
        <div className="ayam-card" aria-live="polite">
          <div className="ayam-valuation-range">
            <div className="ayam-valuation-range__band">
              <span className="ayam-valuation-range__label">Low</span>
              <span className="ayam-valuation-range__figure">
                $<AnimatedNumber value={result.low} />
              </span>
            </div>
            <div className="ayam-valuation-range__band ayam-valuation-range__band--mid">
              <span className="ayam-valuation-range__label">Likely</span>
              <span className="ayam-valuation-range__figure ayam-valuation-range__figure--mid">
                $<AnimatedNumber value={result.mid} />
              </span>
            </div>
            <div className="ayam-valuation-range__band">
              <span className="ayam-valuation-range__label">High</span>
              <span className="ayam-valuation-range__figure">
                $<AnimatedNumber value={result.high} />
              </span>
            </div>
          </div>

          <ResultBand tone="caution">
            This is a directional enterprise-value estimate, not an equity valuation or formal
            appraisal. Subtract debt and add surplus cash only with professional review.
          </ResultBand>

          <p className="fine">
            Data last updated <strong>{dataset.datasetDate}</strong>. Source:{" "}
            <a
              href={
                result.method === "ebitda"
                  ? dataset.sectors[sector].ebitdaMultiple.source.pageUrl
                  : dataset.sectors[sector].revenueMultiple.source.pageUrl
              }
              target="_blank"
              rel="noreferrer"
            >
              Damodaran / NYU Stern
            </a>.
          </p>

          <AyiDisclosure>
            <p>
              Ayi used a <strong>{result.methodLabel}</strong> for{" "}
              {dataset.sectors[sector].label.toLowerCase()} businesses.
            </p>
            {result.operatingHistoryNote && <p>{result.operatingHistoryNote}</p>}
            <p>
              The source data covers US public companies. Ayi reduced the public multiple by
              20–30% as a broad private-company illiquidity adjustment. This is not an AI
              prediction or a substitute for a transaction-based appraisal. Customer concentration,
              owner dependence, contracts, debt, cash, and growth can materially change equity value.
            </p>
          </AyiDisclosure>
        </div>
      )}
    </div>
  );
}
