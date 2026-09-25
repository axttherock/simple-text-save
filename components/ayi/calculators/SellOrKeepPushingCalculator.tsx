"use client";

import { useState } from "react";

import { NumberInput } from "@/components/ayi";
import type { AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  formatMoney,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import {
  sellOrKeepPushing,
  type EnergyLevel,
} from "@/lib/ayi/sellOrKeepPushing";

const MONTH_OPTIONS = [6, 12, 24, 36] as const;
const ENERGY_OPTIONS: Array<{ value: EnergyLevel; label: string }> = [
  { value: "fresh", label: "Fresh" },
  { value: "managing", label: "Managing" },
  { value: "running-on-empty", label: "Running on empty" },
];

export default function SellOrKeepPushingCalculator() {
  const [monthlyClear, setMonthlyClear] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [monthsRealistic, setMonthsRealistic] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [saleOffer, setSaleOffer] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel | null>(null);
  const ready =
    isReadyNumber(monthlyClear) &&
    isReadyNumber(monthsRealistic) &&
    isReadyNumber(saleOffer) &&
    energyLevel !== null;
  const calculation = ready
    ? tryCalculation(() =>
        sellOrKeepPushing({
          monthlyClear,
          monthsRealistic,
          saleOffer,
          energyLevel: { value: energyLevel, source: "user" },
        }),
      )
    : { output: null, error: null };

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Money and energy</p>
          <h2 id="ayi-inputs-heading">Put both choices side by side</h2>
        </div>
        <NumberInput
          id="ayi-sell-monthly-clear"
          label="On a normal month, how much do you clear after all costs?"
          value={monthlyClear.value}
          source={monthlyClear.source}
          onChange={setMonthlyClear}
          prefix="$"
          step={0.01}
          estimate={2_000}
        />

        <fieldset className="ayi-choice-fieldset">
          <legend>Realistically, how many more months would you keep going?</legend>
          <div className="ayi-choice-row">
            {MONTH_OPTIONS.map((months) => (
              <button
                type="button"
                className={`ayi-choice ${monthsRealistic.value === months ? "ayi-choice-active" : ""}`}
                aria-pressed={monthsRealistic.value === months}
                onClick={() => setMonthsRealistic({ value: months, source: "user" })}
                key={months}
              >
                {months === 36 ? "36+" : months} months
              </button>
            ))}
          </div>
        </fieldset>

        <NumberInput
          id="ayi-sell-offer"
          label="What's the best offer you could realistically get to sell today?"
          value={saleOffer.value}
          source={saleOffer.source}
          onChange={setSaleOffer}
          prefix="$"
          step={0.01}
          estimate={12_000}
        />

        <fieldset className="ayi-choice-fieldset">
          <legend>Be honest — how are you feeling about it right now?</legend>
          <div className="ayi-choice-row">
            {ENERGY_OPTIONS.map((option) => (
              <button
                type="button"
                className={`ayi-choice ${energyLevel === option.value ? "ayi-choice-active" : ""}`}
                aria-pressed={energyLevel === option.value}
                onClick={() => setEnergyLevel(option.value)}
                key={option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={
          ready
            ? [
                { label: "Clear per month", value: formatMoney(monthlyClear.value), source: monthlyClear.source },
                { label: "Time left", value: `${monthsRealistic.value} months`, source: monthsRealistic.source },
                { label: "Sale offer", value: formatMoney(saleOffer.value), source: saleOffer.source },
                {
                  label: "Your energy",
                  value: ENERGY_OPTIONS.find((option) => option.value === energyLevel)!.label,
                  source: "user",
                },
              ]
            : []
        }
        figures={
          calculation.output && ready
            ? [
                {
                  label: "Expected from pushing on",
                  value: formatMoney(calculation.output.result.expectedFromPushingOn),
                },
                { label: "Sell today", value: formatMoney(calculation.output.result.saleOffer) },
              ]
            : []
        }
        methodology="Opportunity Cost & Net Present Realization Framework (liquidation valuation vs. fatigue-adjusted enterprise continuation)"
        explanation={
          calculation.output && ready
            ? `We multiplied ${formatMoney(monthlyClear.value)} cleared in a normal month by ${monthsRealistic.value} months, giving ${formatMoney(calculation.output.result.expectedFromPushingOn)} from keeping going. We compared that with the ${formatMoney(saleOffer.value)} offer. Your energy answer stays beside the numbers because a close result can feel very different when you are running on empty.`
            : undefined
        }
      />
    </div>
  );
}
