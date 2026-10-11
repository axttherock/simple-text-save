import { CLOSE_CALL_TOLERANCE } from "@/lib/ayi/defaults";
import type { AyiCalculatorOutput, SourcedNumber, SourcedValue } from "@/lib/ayi/types";
import { money, nonNegative, round } from "@/lib/ayi/validation";

export type EnergyLevel = "fresh" | "managing" | "running-on-empty";
export type SellOrKeepDecision = "keep-pushing" | "take-offer" | "close-call";

export interface SellOrKeepPushingInput {
  monthlyClear: SourcedNumber;
  monthsRealistic: SourcedNumber;
  saleOffer: SourcedNumber;
  energyLevel: SourcedValue<EnergyLevel>;
}

export interface SellOrKeepPushingResult {
  expectedFromPushingOn: number;
  saleOffer: number;
  difference: number;
  decision: SellOrKeepDecision;
  energyLevel: EnergyLevel;
}

const ENERGY_LABELS: Record<EnergyLevel, string> = {
  fresh: "Fresh",
  managing: "Managing",
  "running-on-empty": "Running on empty",
};

export function sellOrKeepPushing(
  input: SellOrKeepPushingInput,
): AyiCalculatorOutput<SellOrKeepPushingResult> {
  const monthlyClear = nonNegative("Monthly amount cleared", input.monthlyClear);
  const monthsRealistic = nonNegative("Months realistic", input.monthsRealistic);
  const saleOffer = nonNegative("Sale offer", input.saleOffer);
  const expectedFromPushingOn = monthlyClear * monthsRealistic;
  const difference = expectedFromPushingOn - saleOffer;
  const comparisonBase = Math.max(expectedFromPushingOn, saleOffer, 1);
  const closeCall = Math.abs(difference) <= comparisonBase * CLOSE_CALL_TOLERANCE;
  const decision: SellOrKeepDecision = closeCall
    ? "close-call"
    : difference > 0
      ? "keep-pushing"
      : "take-offer";
  const result: SellOrKeepPushingResult = {
    expectedFromPushingOn: round(expectedFromPushingOn),
    saleOffer: round(saleOffer),
    difference: round(difference),
    decision,
    energyLevel: input.energyLevel.value,
  };
  const numericView =
    decision === "close-call"
      ? `The two choices are numerically close: ${money(expectedFromPushingOn)} from pushing on versus ${money(saleOffer)} from the offer.`
      : `On the numbers alone, ${decision === "keep-pushing" ? "keep pushing" : "take the offer"} comes out ahead.`;
  const message = `${numericView} But numbers aren't everything — you marked yourself as '${ENERGY_LABELS[input.energyLevel.value]}.' If you're running on empty, even a numerically close decision might be worth resolving in favor of your own energy. This one's genuinely your call — Ayi's just here to make the numbers clear.`;

  if (input.energyLevel.value === "running-on-empty") return { result, mood: "worried", message };
  if (closeCall || input.energyLevel.value === "managing") return { result, mood: "thinking", message };
  return { result, mood: "happy", message };
}
