"use client";

import { useState } from "react";

import { AddItemsList, NumberInput, PercentInput } from "@/components/ayi";
import type { AyiLineItem, AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  formatMoney,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import { BILL_CATEGORIES } from "@/lib/ayi/defaults";
import { safeTakeHome } from "@/lib/ayi/safeTakeHome";

const STOCK_SUGGESTIONS = ["Ingredients", "Packaging", "Fuel", "Cleaning supplies"];

export default function SafeTakeHomeCalculator() {
  const [cashOnHand, setCashOnHand] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [billsOwed, setBillsOwed] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [bills, setBills] = useState<AyiLineItem[]>([]);
  const [nextMonthStock, setNextMonthStock] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [stockItems, setStockItems] = useState<AyiLineItem[]>([]);
  const [loanPayment, setLoanPayment] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [newLoanMoney, setNewLoanMoney] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [taxPercentage, setTaxPercentage] = useState<AyiNumericValue>({
    value: 25,
    source: "estimated",
  });

  const ready =
    isReadyNumber(cashOnHand) &&
    isReadyNumber(billsOwed) &&
    isReadyNumber(nextMonthStock) &&
    isReadyNumber(loanPayment) &&
    isReadyNumber(taxPercentage);
  const calculation = ready
    ? tryCalculation(() =>
        safeTakeHome({
          cashOnHand,
          billsOwed,
          nextMonthStock,
          loanPayment,
          newLoanMoney: isReadyNumber(newLoanMoney) ? newLoanMoney : undefined,
          taxPercentage,
        }),
      )
    : { output: null, error: null };
  const provenance = ready
    ? [
        { label: "Cash on hand", value: formatMoney(cashOnHand.value), source: cashOnHand.source },
        { label: "Bills owed", value: formatMoney(billsOwed.value), source: billsOwed.source },
        { label: "Next month's stock", value: formatMoney(nextMonthStock.value), source: nextMonthStock.source },
        { label: "Loan payment", value: formatMoney(loanPayment.value), source: loanPayment.source },
        ...(isReadyNumber(newLoanMoney)
          ? [{ label: "New loan money", value: formatMoney(newLoanMoney.value), source: newLoanMoney.source }]
          : []),
        { label: "Tax reserve", value: `${taxPercentage.value}%`, source: taxPercentage.source },
      ]
    : [];

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your numbers</p>
          <h2 id="ayi-inputs-heading">Protect what the business still needs</h2>
        </div>

        <NumberInput
          id="ayi-take-home-cash"
          label="How much cash do you have right now — bank plus cash box combined?"
          value={cashOnHand.value}
          source={cashOnHand.source}
          onChange={setCashOnHand}
          prefix="$"
          step={0.01}
          estimate={5_000}
        />
        <NumberInput
          id="ayi-take-home-bills"
          label="Bills you still owe"
          value={billsOwed.value}
          source={billsOwed.source}
          onChange={setBillsOwed}
          prefix="$"
          step={0.01}
          estimate={1_500}
        />
        <AddItemsList
          id="ayi-bills-list"
          label="Or add those bills one at a time"
          items={bills}
          onChange={setBills}
          onTotalChange={setBillsOwed}
          suggestions={[...BILL_CATEGORIES]}
        />
        <NumberInput
          id="ayi-take-home-stock"
          label="What will you need for next month's stock or supplies?"
          value={nextMonthStock.value}
          source={nextMonthStock.source}
          onChange={setNextMonthStock}
          prefix="$"
          step={0.01}
          estimate={1_000}
        />
        <AddItemsList
          id="ayi-stock-list"
          label="Or add next month's stock one item at a time"
          items={stockItems}
          onChange={setStockItems}
          onTotalChange={setNextMonthStock}
          suggestions={STOCK_SUGGESTIONS}
        />
        <NumberInput
          id="ayi-take-home-loan-payment"
          label="Loan payment due"
          value={loanPayment.value}
          source={loanPayment.source}
          onChange={setLoanPayment}
          prefix="$"
          step={0.01}
          estimate={0}
          estimateLabel="No payment due? Use $0"
        />
        <NumberInput
          id="ayi-take-home-new-loan"
          label="Did you just take out a new loan? Leave blank if no."
          value={newLoanMoney.value}
          source={newLoanMoney.source}
          onChange={setNewLoanMoney}
          prefix="$"
          step={0.01}
        />
        <PercentInput
          id="ayi-take-home-tax"
          label="Roughly what percentage do you usually set aside for taxes?"
          value={taxPercentage.value}
          source={taxPercentage.source}
          onChange={setTaxPercentage}
          helpText="Many owners set aside about 20–30%. Check with a tax preparer for your exact number."
        />
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={provenance}
        figures={
          calculation.output && ready
            ? [
                { label: "Free before tax reserve", value: formatMoney(calculation.output.result.beforeTax) },
                { label: "Tax reserve", value: formatMoney(calculation.output.result.taxReserve) },
                { label: "Safe take-home", value: formatMoney(calculation.output.result.safeTakeHome) },
              ]
            : []
        }
        methodology="Working Capital Buffer & Tax Reserve Hygiene (committed overhead isolation + operating reserve buffer)"
        explanation={
          calculation.output && ready
            ? `We started with ${formatMoney(cashOnHand.value)} cash, subtracted ${formatMoney(billsOwed.value)} of bills, ${formatMoney(nextMonthStock.value)} for next month's stock, and the ${formatMoney(loanPayment.value)} loan payment${isReadyNumber(newLoanMoney) ? `, then added ${formatMoney(newLoanMoney.value)} of new loan money` : ""}. That left ${formatMoney(calculation.output.result.beforeTax)} before taxes. Setting aside ${taxPercentage.value}% leaves ${formatMoney(calculation.output.result.safeTakeHome)} to take home.`
            : undefined
        }
        caution="This is a rough guide, not tax advice — a local accountant or tax preparer will be more accurate for your exact situation."
      />
    </div>
  );
}
