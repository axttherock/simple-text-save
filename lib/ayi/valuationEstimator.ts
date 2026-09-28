import { FALLBACK_VALUATION_DATASET } from "@/lib/valuation/fallback-data";
import type { ValuationDataset, ValuationSector } from "@/lib/valuation/types";

export type { ValuationSector } from "@/lib/valuation/types";

export const VALUATION_SECTOR_MULTIPLES = FALLBACK_VALUATION_DATASET.sectors;

export interface ValuationInput {
  sector: ValuationSector;
  annualRevenue: number;
  annualEbitda: number;
  yearsInOperation: number;
}

export interface ValuationResult {
  low: number;
  mid: number;
  high: number;
  method: "ebitda" | "revenue";
  methodLabel: string;
  operatingHistoryNote: string | null;
}

export function calculateValuation(
  input: ValuationInput,
  dataset: ValuationDataset = FALLBACK_VALUATION_DATASET,
): ValuationResult {
  if (!Number.isFinite(input.annualRevenue) || input.annualRevenue <= 0) {
    throw new Error("Annual revenue needs to be more than zero.");
  }
  if (!Number.isFinite(input.annualEbitda) || input.annualEbitda < 0) {
    throw new Error("Annual EBITDA cannot be negative.");
  }
  if (!Number.isFinite(input.yearsInOperation) || input.yearsInOperation < 0) {
    throw new Error("Years in operation cannot be negative.");
  }

  const table = dataset.sectors[input.sector];
  const useEbitda = input.annualEbitda / input.annualRevenue >= 0.05;
  const multiple = useEbitda ? table.ebitdaMultiple : table.revenueMultiple;
  const base = useEbitda ? input.annualEbitda : input.annualRevenue;
  const historyFactor = input.yearsInOperation < 2 ? 0.85 : 1;

  return {
    low: Math.round(base * multiple.low * historyFactor),
    mid: Math.round(base * multiple.mid * historyFactor),
    high: Math.round(base * multiple.high * historyFactor),
    method: useEbitda ? "ebitda" : "revenue",
    methodLabel: useEbitda
      ? `${multiple.low}x–${multiple.high}x annual EBITDA (EV/EBITDA)`
      : `${multiple.low}x–${multiple.high}x annual revenue (revenue multiple)`,
    operatingHistoryNote:
      historyFactor < 1
        ? "Reduced by 15% because a business under 2 years old has a shorter track record for a buyer to evaluate."
        : null,
  };
}
