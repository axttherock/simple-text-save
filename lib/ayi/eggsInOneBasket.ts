import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";
import { nonNegative, round } from "@/lib/ayi/validation";

export interface IncomeSource {
  label: string;
  daysPerWeek: SourcedNumber;
}

export interface EggsInOneBasketInput {
  sources: IncomeSource[];
}

export interface IncomeSourceShare {
  label: string;
  daysPerWeek: number;
  share: number;
}

export interface EggsInOneBasketResult {
  totalDays: number;
  shares: IncomeSourceShare[];
  largestShare: number;
  largestSource: string;
}

export function eggsInOneBasket(
  input: EggsInOneBasketInput,
): AyiCalculatorOutput<EggsInOneBasketResult> {
  if (input.sources.length === 0 || input.sources.length > 5) {
    throw new RangeError("Add between one and five income sources.");
  }

  const cleanSources = input.sources.map((source) => {
    const days = nonNegative(`${source.label} days per week`, source.daysPerWeek);
    if (days > 7) throw new RangeError("Days per week cannot be greater than seven.");
    return { label: source.label.trim() || "Unnamed source", days };
  });
  const totalDays = cleanSources.reduce((sum, source) => sum + source.days, 0);
  if (totalDays === 0) throw new RangeError("At least one income source needs more than zero days.");

  const shares = cleanSources.map((source) => ({
    label: source.label,
    daysPerWeek: source.days,
    share: round(source.days / totalDays, 4),
  }));
  const largest = shares.reduce((current, source) =>
    source.share > current.share ? source : current,
  );
  const result: EggsInOneBasketResult = {
    totalDays: round(totalDays),
    shares,
    largestShare: largest.share,
    largestSource: largest.label,
  };
  const largestPercent = Math.round(largest.share * 100);

  if (largest.share > 0.7) {
    return {
      result,
      mood: "worried",
      message: `${largestPercent}% of your money comes from just one place. If that dries up even for a short while, it would hit hard — worth thinking about a second source.`,
    };
  }

  if (shares.length >= 3 && largest.share <= 0.5) {
    return {
      result,
      mood: "happy",
      message: "Nice and spread out — if one source has a bad week, you're not relying on it alone.",
    };
  }

  return {
    result,
    mood: "thinking",
    message: `${largestPercent}% comes from ${largest.label}. That is not extreme, but a little more spread would give you a better cushion.`,
  };
}
