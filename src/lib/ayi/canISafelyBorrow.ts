import { WEEKS_PER_MONTH } from "@/lib/ayi/defaults";
import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";
import { nonNegative, positive, round } from "@/lib/ayi/validation";

export interface CanISafelyBorrowInput {
  slowWeekIncome: SourcedNumber;
  monthlyPayment: SourcedNumber;
  assetLifeYears: SourcedNumber;
  loanYears: SourcedNumber;
}

export interface CanISafelyBorrowResult {
  weeklyPayment: number;
  safeWeeklyPayment: number;
  paymentOk: boolean;
  tenorOk: boolean;
}

export function canISafelyBorrow(
  input: CanISafelyBorrowInput,
): AyiCalculatorOutput<CanISafelyBorrowResult> {
  const slowWeekIncome = nonNegative("Slow-week income", input.slowWeekIncome);
  const monthlyPayment = nonNegative("Monthly payment", input.monthlyPayment);
  const assetLifeYears = positive("Asset life", input.assetLifeYears);
  const loanYears = positive("Loan length", input.loanYears);

  const safeWeeklyPayment = slowWeekIncome * 0.5;
  const weeklyPayment = monthlyPayment / WEEKS_PER_MONTH;
  const paymentOk = weeklyPayment <= safeWeeklyPayment;
  const tenorOk = loanYears <= assetLifeYears;
  const result: CanISafelyBorrowResult = {
    weeklyPayment: round(weeklyPayment),
    safeWeeklyPayment: round(safeWeeklyPayment),
    paymentOk,
    tenorOk,
  };

  if (paymentOk && tenorOk) {
    return {
      result,
      mood: "happy",
      message:
        "This loan looks manageable — even on a slow week, you'd have room to pay it, and it matches how long the thing will last.",
    };
  }

  if (!paymentOk) {
    return {
      result,
      mood: "worried",
      message:
        "On a slow week, this payment would eat up more than half your income — risky. Consider a smaller loan or a longer payoff period.",
    };
  }

  return {
    result,
    mood: "worried",
    message:
      "You'd still be paying this off after it wears out. Try to match the loan length closer to how long it'll actually last.",
  };
}
