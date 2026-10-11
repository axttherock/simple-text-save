import {
  CLOSE_CALL_TOLERANCE,
  OPERATING_WEEKS_PER_YEAR,
  RISK_BUFFERS,
  SAFE_MONEY_RATE,
  type AyiRiskLevel,
} from "@/lib/ayi/defaults";
import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";
import { money, nonNegative, percentage, positive, round } from "@/lib/ayi/validation";

export interface ShouldIBuyThisInput {
  cost: SourcedNumber;
  dailyExtra: SourcedNumber;
  daysPerWeek: SourcedNumber;
  riskLevel: AyiRiskLevel;
  /** Optional user-facing percentage points, for example 3.5 for 3.5%. */
  safeMoneyRate?: SourcedNumber;
}

export interface ShouldIBuyThisResult {
  yearlyExtra: number;
  minimumNeeded: number;
  annualRequiredReturnRate: number;
  surplus: number;
  clearsBar: boolean;
}

export function shouldIBuyThis(
  input: ShouldIBuyThisInput,
): AyiCalculatorOutput<ShouldIBuyThisResult> {
  const cost = positive("Cost", input.cost);
  const dailyExtra = nonNegative("Daily extra income", input.dailyExtra);
  const daysPerWeek = positive("Days per week", input.daysPerWeek);
  if (daysPerWeek > 7) throw new RangeError("Days per week cannot be greater than seven.");

  const safeRate = input.safeMoneyRate
    ? percentage("Safe-money rate", input.safeMoneyRate)
    : SAFE_MONEY_RATE;
  const annualRequiredReturnRate = safeRate + RISK_BUFFERS[input.riskLevel];
  const yearlyExtra = dailyExtra * daysPerWeek * OPERATING_WEEKS_PER_YEAR;
  const minimumNeeded = cost * annualRequiredReturnRate;
  const surplus = yearlyExtra - minimumNeeded;
  const closeBand = minimumNeeded * CLOSE_CALL_TOLERANCE;

  const result: ShouldIBuyThisResult = {
    yearlyExtra: round(yearlyExtra),
    minimumNeeded: round(minimumNeeded),
    annualRequiredReturnRate: round(annualRequiredReturnRate, 4),
    surplus: round(surplus),
    clearsBar: yearlyExtra >= minimumNeeded,
  };

  if (surplus > closeBand) {
    return {
      result,
      mood: "happy",
      message: "Nice — this looks worth it! Even after the risk, you're likely to come out ahead.",
    };
  }

  if (Math.abs(surplus) <= closeBand) {
    return {
      result,
      mood: "thinking",
      message:
        "This is a close call — it might work, but there's not much cushion if things go slower than planned.",
    };
  }

  return {
    result,
    mood: "worried",
    message: `Careful — right now this doesn't look worth the risk. It would need to bring in at least ${money(minimumNeeded)}/year to make sense.`,
  };
}
