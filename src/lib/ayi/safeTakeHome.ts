import { TAX_RESERVE_DEFAULT } from "@/lib/ayi/defaults";
import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";
import { money, nonNegative, percentage, round } from "@/lib/ayi/validation";

export interface SafeTakeHomeInput {
  cashOnHand: SourcedNumber;
  billsOwed: SourcedNumber;
  nextMonthStock: SourcedNumber;
  loanPayment: SourcedNumber;
  newLoanMoney?: SourcedNumber;
  /** Optional user-facing percentage points, for example 25 for 25%. */
  taxPercentage?: SourcedNumber;
}

export interface SafeTakeHomeResult {
  beforeTax: number;
  taxReserve: number;
  safeTakeHome: number;
  taxPercentage: number;
}

export function safeTakeHome(
  input: SafeTakeHomeInput,
): AyiCalculatorOutput<SafeTakeHomeResult> {
  const cashOnHand = nonNegative("Cash on hand", input.cashOnHand);
  const billsOwed = nonNegative("Bills owed", input.billsOwed);
  const nextMonthStock = nonNegative("Next month's stock", input.nextMonthStock);
  const loanPayment = nonNegative("Loan payment", input.loanPayment);
  const newLoanMoney = input.newLoanMoney ? nonNegative("New loan money", input.newLoanMoney) : 0;
  const taxPercentage = input.taxPercentage
    ? percentage("Tax percentage", input.taxPercentage)
    : TAX_RESERVE_DEFAULT;

  const beforeTax = cashOnHand - billsOwed - nextMonthStock - loanPayment + newLoanMoney;
  const taxReserve = beforeTax * taxPercentage;
  const safeAmount = beforeTax - taxReserve;
  const result: SafeTakeHomeResult = {
    beforeTax: round(beforeTax),
    taxReserve: round(taxReserve),
    safeTakeHome: round(safeAmount),
    taxPercentage: round(taxPercentage, 4),
  };
  const message = `Before taxes, you've got ${money(beforeTax)} free and clear. Set aside about ${money(taxReserve)} for taxes first — that leaves ${money(safeAmount)} that's genuinely, safely yours to take home.`;

  if (safeAmount > 0) return { result, mood: "happy", message };
  if (safeAmount === 0) return { result, mood: "thinking", message };
  return { result, mood: "worried", message };
}
