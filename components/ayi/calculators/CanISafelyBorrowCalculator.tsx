"use client";

import { useState } from "react";

import { NumberInput, PickerWithDefault } from "@/components/ayi";
import type { AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  formatMoney,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import { ASSET_LIFESPANS } from "@/lib/ayi/defaults";
import { canISafelyBorrow } from "@/lib/ayi/canISafelyBorrow";

const ASSET_OPTIONS = ASSET_LIFESPANS.map((asset) => ({ ...asset }));

export default function CanISafelyBorrowCalculator() {
  const [slowWeekIncome, setSlowWeekIncome] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [monthlyPayment, setMonthlyPayment] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [assetType, setAssetType] = useState("");
  const [assetLifeYears, setAssetLifeYears] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [loanYears, setLoanYears] = useState<AyiNumericValue>(EMPTY_NUMBER);

  const ready =
    isReadyNumber(slowWeekIncome) &&
    isReadyNumber(monthlyPayment) &&
    isReadyNumber(assetLifeYears) &&
    isReadyNumber(loanYears) &&
    assetType !== "";
  const calculation = ready
    ? tryCalculation(() =>
        canISafelyBorrow({ slowWeekIncome, monthlyPayment, assetLifeYears, loanYears }),
      )
    : { output: null, error: null };
  const assetLabel = ASSET_OPTIONS.find((option) => option.value === assetType)?.label ?? "Asset";
  const provenance = ready
    ? [
        { label: "Slow-week sales", value: formatMoney(slowWeekIncome.value), source: slowWeekIncome.source },
        { label: "Monthly payment", value: formatMoney(monthlyPayment.value), source: monthlyPayment.source },
        { label: assetLabel + " life", value: `${assetLifeYears.value} years`, source: assetLifeYears.source },
        { label: "Loan length", value: `${loanYears.value} years`, source: loanYears.source },
      ]
    : [];

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your numbers</p>
          <h2 id="ayi-inputs-heading">Check the payment and the payoff time</h2>
        </div>

        <NumberInput
          id="ayi-borrow-slow-week"
          label="On a slow week, roughly how much do you sell?"
          value={slowWeekIncome.value}
          source={slowWeekIncome.source}
          onChange={setSlowWeekIncome}
          prefix="$"
          step={0.01}
          estimate={1_000}
        />
        <NumberInput
          id="ayi-borrow-monthly-payment"
          label="How much would the lender ask you to pay each month?"
          value={monthlyPayment.value}
          source={monthlyPayment.source}
          onChange={setMonthlyPayment}
          prefix="$"
          step={0.01}
          estimate={250}
        />
        <PickerWithDefault
          id="ayi-borrow-asset"
          label="What are you buying?"
          options={ASSET_OPTIONS}
          selectedValue={assetType}
          onSelectedValueChange={setAssetType}
          numberLabel="How many years should it last?"
          numberValue={assetLifeYears.value}
          numberSource={assetLifeYears.source}
          onNumberChange={setAssetLifeYears}
          numberSuffix="years"
          min={0.1}
          step={0.5}
          helpText="This starting lifespan is only a typical guess — edit it if you know better."
        />
        <NumberInput
          id="ayi-borrow-loan-years"
          label="How many years to pay the loan back?"
          value={loanYears.value}
          source={loanYears.source}
          onChange={setLoanYears}
          suffix="years"
          min={0.1}
          step={0.5}
          estimate={3}
        />

        <p className="ayi-info-tip">
          Many places have small-business loan programs through a local bank, credit union, or a
          government-backed scheme. Ask about them before you commit.
        </p>
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={provenance}
        figures={
          calculation.output && ready
            ? [
                { label: "Payment per week", value: formatMoney(calculation.output.result.weeklyPayment) },
                { label: "Slow-week safety limit", value: formatMoney(calculation.output.result.safeWeeklyPayment) },
              ]
            : []
        }
        methodology="Debt Service Coverage & Asset-Liability Lifespan Matching (<50% slow-week cash flow ceiling)"
        explanation={
          calculation.output && ready
            ? `We divided the ${formatMoney(monthlyPayment.value)} monthly payment by 4.33, which is about ${formatMoney(calculation.output.result.weeklyPayment)} a week. We checked that against half of your ${formatMoney(slowWeekIncome.value)} slow-week sales: ${formatMoney(calculation.output.result.safeWeeklyPayment)}. We also checked that the ${loanYears.value}-year loan does not run longer than the ${assetLifeYears.value} years the ${assetLabel.toLowerCase()} should last.`
            : undefined
        }
      />
    </div>
  );
}
