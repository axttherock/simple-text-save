export type ValuationSector =
  | "retail_ecommerce"
  | "professional_services"
  | "food_beverage"
  | "software_saas"
  | "manufacturing"
  | "agency_marketing"
  | "healthcare_services"
  | "construction_trades";

interface MultipleRange {
  low: number;
  mid: number;
  high: number;
}

interface SectorMultiple {
  label: string;
  revenueMultiple: MultipleRange;
  earningsMultiple: MultipleRange;
}

/**
 * PLACEHOLDER DATA — directional defaults only.
 *
 * These ranges are not sourced from a live transaction database and must receive
 * a proper market/geography data pass before they are treated as current valuation
 * benchmarks. Keep the in-product directional-estimate warning attached to results.
 */
export const VALUATION_SECTOR_MULTIPLES: Record<ValuationSector, SectorMultiple> = {
  retail_ecommerce: {
    label: "Retail / E-commerce",
    revenueMultiple: { low: 0.4, mid: 0.7, high: 1.1 },
    earningsMultiple: { low: 2, mid: 3, high: 4.5 },
  },
  professional_services: {
    label: "Professional Services",
    revenueMultiple: { low: 0.5, mid: 0.9, high: 1.4 },
    earningsMultiple: { low: 2.5, mid: 3.5, high: 5 },
  },
  food_beverage: {
    label: "Food & Beverage",
    revenueMultiple: { low: 0.3, mid: 0.5, high: 0.8 },
    earningsMultiple: { low: 1.8, mid: 2.5, high: 3.5 },
  },
  software_saas: {
    label: "Software / SaaS",
    revenueMultiple: { low: 1.5, mid: 2.5, high: 4 },
    earningsMultiple: { low: 4, mid: 6, high: 9 },
  },
  manufacturing: {
    label: "Manufacturing",
    revenueMultiple: { low: 0.4, mid: 0.7, high: 1 },
    earningsMultiple: { low: 2.5, mid: 3.5, high: 5 },
  },
  agency_marketing: {
    label: "Agency / Marketing",
    revenueMultiple: { low: 0.5, mid: 0.8, high: 1.2 },
    earningsMultiple: { low: 2, mid: 3, high: 4 },
  },
  healthcare_services: {
    label: "Healthcare Services",
    revenueMultiple: { low: 0.6, mid: 1, high: 1.5 },
    earningsMultiple: { low: 2.5, mid: 3.8, high: 5.5 },
  },
  construction_trades: {
    label: "Construction / Trades",
    revenueMultiple: { low: 0.3, mid: 0.5, high: 0.8 },
    earningsMultiple: { low: 2, mid: 3, high: 4 },
  },
};

export interface ValuationInput {
  sector: ValuationSector;
  annualRevenue: number;
  annualProfit: number;
  yearsInOperation: number;
}

export interface ValuationResult {
  low: number;
  mid: number;
  high: number;
  method: "earnings" | "revenue";
  methodLabel: string;
  operatingHistoryNote: string | null;
}

export function calculateValuation(input: ValuationInput): ValuationResult {
  if (!Number.isFinite(input.annualRevenue) || input.annualRevenue <= 0) {
    throw new Error("Annual revenue needs to be more than zero.");
  }
  if (!Number.isFinite(input.annualProfit) || input.annualProfit < 0) {
    throw new Error("Annual profit cannot be negative.");
  }
  if (!Number.isFinite(input.yearsInOperation) || input.yearsInOperation < 0) {
    throw new Error("Years in operation cannot be negative.");
  }

  const table = VALUATION_SECTOR_MULTIPLES[input.sector];
  const useEarnings = input.annualProfit / input.annualRevenue >= 0.05;
  const multiple = useEarnings ? table.earningsMultiple : table.revenueMultiple;
  const base = useEarnings ? input.annualProfit : input.annualRevenue;
  const historyFactor = input.yearsInOperation < 2 ? 0.85 : 1;

  return {
    low: Math.round(base * multiple.low * historyFactor),
    mid: Math.round(base * multiple.mid * historyFactor),
    high: Math.round(base * multiple.high * historyFactor),
    method: useEarnings ? "earnings" : "revenue",
    methodLabel: useEarnings
      ? `${multiple.low}x–${multiple.high}x annual profit (earnings multiple)`
      : `${multiple.low}x–${multiple.high}x annual revenue (revenue multiple)`,
    operatingHistoryNote:
      historyFactor < 1
        ? "Reduced by 15% because a business under 2 years old has a shorter track record for a buyer to evaluate."
        : null,
  };
}
