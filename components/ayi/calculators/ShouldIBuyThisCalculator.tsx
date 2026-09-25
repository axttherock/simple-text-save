"use client";

import { useState } from "react";

import { NumberInput, PercentInput } from "@/components/ayi";
import type { AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  formatMoney,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import { type AyiRiskLevel } from "@/lib/ayi/defaults";
import { shouldIBuyThis } from "@/lib/ayi/shouldIBuyThis";

const RISK_OPTIONS: Array<{ value: AyiRiskLevel; label: string }> = [
  { value: "pretty-safe", label: "Pretty safe" },
  { value: "a-bit-risky", label: "A bit risky" },
  { value: "really-risky", label: "Really risky" },
];

export default function ShouldIBuyThisCalculator() {
  const [cost, setCost] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [dailyExtra, setDailyExtra] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [daysPerWeek, setDaysPerWeek] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [safeMoneyRate, setSafeMoneyRate] = useState<AyiNumericValue>({
    value: 3.5,
    source: "estimated",
  });
  const [riskLevel, setRiskLevel] = useState<AyiRiskLevel | null>(null);

  const ready =
    isReadyNumber(cost) &&
    isReadyNumber(dailyExtra) &&
    isReadyNumber(daysPerWeek) &&
    isReadyNumber(safeMoneyRate) &&
    riskLevel !== null;
  const calculation = ready
    ? tryCalculation(() =>
        shouldIBuyThis({ cost, dailyExtra, daysPerWeek, safeMoneyRate, riskLevel }),
      )
    : { output: null, error: null };

  const provenance = ready
    ? [
        { label: "Purchase cost", value: formatMoney(cost.value), source: cost.source },
        { label: "Extra on a good day", value: formatMoney(dailyExtra.value), source: dailyExtra.source },
        { label: "Days used each week", value: String(daysPerWeek.value), source: daysPerWeek.source },
        {
          label: "Safe-money rate",
          value: `${safeMoneyRate.value}%`,
          source: safeMoneyRate.source,
        },
        {
          label: "Risk level",
          value: RISK_OPTIONS.find((option) => option.value === riskLevel)!.label,
          source: "user" as const,
        },
      ]
    : [];

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your numbers</p>
          <h2 id="ayi-inputs-heading">Tell Ayi about the purchase</h2>
        </div>

        <NumberInput
          id="ayi-buy-cost"
          label="What does it cost?"
          value={cost.value}
          source={cost.source}
          onChange={setCost}
          prefix="$"
          step={0.01}
          estimate={1_000}
        />
        <NumberInput
          id="ayi-buy-daily-extra"
          label="On a normal good day, how much extra could this bring in?"
          value={dailyExtra.value}
          source={dailyExtra.source}
          onChange={setDailyExtra}
          prefix="$"
          step={0.01}
          estimate={50}
        />
        <NumberInput
          id="ayi-buy-days"
          label="How many days a week would you actually use it?"
          value={daysPerWeek.value}
          source={daysPerWeek.source}
          onChange={setDaysPerWeek}
          min={1}
          max={7}
          step={1}
          suffix="days"
          estimate={5}
        />

        <fieldset className="ayi-choice-fieldset">
          <legend>How risky does this purchase feel?</legend>
          <div className="ayi-choice-row">
            {RISK_OPTIONS.map((option) => (
              <button
                type="button"
                className={`ayi-choice ${riskLevel === option.value ? "ayi-choice-active" : ""}`}
                aria-pressed={riskLevel === option.value}
                onClick={() => setRiskLevel(option.value)}
                key={option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <PercentInput
          id="ayi-buy-safe-rate"
          label="What could safe money earn instead?"
          value={safeMoneyRate.value}
          source={safeMoneyRate.source}
          onChange={setSafeMoneyRate}
          step={0.1}
          helpText="Ayi starts with 3.5%, a rough low-risk cash return as of 2026. You can change it."
        />
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={provenance}
        figures={
          calculation.output && ready
            ? [
                { label: "Possible extra per year", value: formatMoney(calculation.output.result.yearlyExtra) },
                { label: "Minimum worth earning", value: formatMoney(calculation.output.result.minimumNeeded) },
              ]
            : []
        }
        methodology="Capital Budgeting & Hurdle-Rate ROI Model (risk-adjusted cost of capital payback)"
        explanation={
          calculation.output && ready
            ? `We multiplied ${formatMoney(dailyExtra.value)} extra on a good day by ${daysPerWeek.value} days a week and 50 working weeks. That gives ${formatMoney(calculation.output.result.yearlyExtra)} a year. We compared it with needing at least ${formatMoney(calculation.output.result.minimumNeeded)} a year to be worth the risk, using the ${safeMoneyRate.value}% safe-money rate plus the risk level you chose.`
            : undefined
        }
      />
    </div>
  );
}
