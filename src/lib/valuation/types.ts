export type ValuationSector =
  | "retail_ecommerce"
  | "professional_services"
  | "food_beverage"
  | "software_saas"
  | "manufacturing"
  | "agency_marketing"
  | "healthcare_services"
  | "construction_trades";

export interface MultipleRange {
  low: number;
  mid: number;
  high: number;
}

export interface ValuationSource {
  name: "Aswath Damodaran / NYU Stern";
  datasetDate: string;
  geography: "United States";
  companyType: "Public companies";
  pageUrl: string;
  rawFileUrl: string;
}

export interface AppliedDiscounts {
  low: number;
  mid: number;
  high: number;
  rationale: string;
  sourceUrl: string;
}

export interface SourcedMultipleRange extends MultipleRange {
  publicCompanyBase: number;
  discountApplied: AppliedDiscounts;
  source: ValuationSource;
}

export interface SectorValuationMultiple {
  label: string;
  mappedIndustries: string[];
  mappingRationale: string;
  revenueMultiple: SourcedMultipleRange;
  ebitdaMultiple: SourcedMultipleRange;
}

export interface ValuationDataset {
  schemaVersion: 1;
  datasetDate: string;
  refreshedAt: string;
  sectors: Record<ValuationSector, SectorValuationMultiple>;
}
