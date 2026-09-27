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
  VALUATION_SECTOR_MULTIPLES,
  type ValuationSector,
} from "@/lib/ayi/valuationEstimator";

export default function ValuationEstimator() {
  const [sector, setSector] = useState<ValuationSector>("professional_services");
  const [annualRevenue, setAnnualRevenue] = useState<number | "">("");
  const [annualProfit, setAnnualProfit] = useState<number | "">("");
  const [yearsInOperation, setYearsInOperation] = useState<number | "">("");
  const { markCompleted } = useAyiUsageAnalytics();

  const result = useMemo(() => {
    if (annualRevenue === "" || annualRevenue <= 0) return null;
    return calculateValuation({
      sector,
      annualRevenue,
      annualProfit: annualProfit === "" ? 0 : annualProfit,
      yearsInOperation: yearsInOperation === "" ? 5 : yearsInOperation,
    });
  }, [annualProfit, annualRevenue, sector, yearsInOperation]);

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
            {Object.entries(VALUATION_SECTOR_MULTIPLES).map(([key, value]) => (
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
          id="ayi-valuation-profit"
          label="Annual profit (owner earnings / SDE)"
          prefix="$"
          value={annualProfit}
          onChange={setAnnualProfit}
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
            This is a directional estimate, not a formal valuation. Do not use it in a sale, loan
            application, or investor conversation without professional review.
          </ResultBand>

          <AyiDisclosure>
            <p>
              Ayi used a <strong>{result.methodLabel}</strong> for{" "}
              {VALUATION_SECTOR_MULTIPLES[sector].label.toLowerCase()} businesses.
            </p>
            {result.operatingHistoryNote && <p>{result.operatingHistoryNote}</p>}
            <p>
              These fixed, reviewable sector ranges are directional defaults—not live market data
              and not an AI prediction. Customer concentration, owner dependence, contracts, debt,
              and growth can materially change a real valuation.
            </p>
          </AyiDisclosure>
        </div>
      )}
    </div>
  );
}
