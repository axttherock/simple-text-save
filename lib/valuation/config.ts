import type { ValuationSector } from "@/lib/valuation/types";

export const DAMODARAN_REVENUE_PAGE_URL =
  "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/psdata.html";
export const DAMODARAN_REVENUE_FILE_URL =
  "https://www.stern.nyu.edu/~adamodar/pc/datasets/psdata.xls";
export const DAMODARAN_EBITDA_PAGE_URL =
  "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/vebitda.html";
export const DAMODARAN_EBITDA_FILE_URL =
  "https://www.stern.nyu.edu/~adamodar/pc/datasets/vebitda.xls";

export const PRIVATE_COMPANY_DISCOUNTS = {
  low: 0.3,
  mid: 0.25,
  high: 0.2,
  rationale:
    "Public-company multiples are reduced by 20–30% for a small private-company estimate. The range is a broad screening convention, not a company-specific appraisal.",
  sourceUrl:
    "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/valquestions/illiquiddisc.htm",
} as const;

interface SectorMapping {
  label: string;
  industries: string[];
  rationale: string;
}

/**
 * AYAM's owner-friendly sectors are broader than Damodaran's public-company industries.
 * We blend the named rows by firm count so a small public cohort does not carry the same
 * weight as a much larger one. These mappings are intentionally explicit and auditable.
 */
export const SECTOR_MAPPINGS: Record<ValuationSector, SectorMapping> = {
  retail_ecommerce: {
    label: "Retail / E-commerce",
    industries: ["Retail (General)", "Retail (Special Lines)", "Retail (Distributors)"],
    rationale:
      "Combines broad, specialist, and distributor retail rows; Damodaran has no single e-commerce row.",
  },
  professional_services: {
    label: "Professional Services",
    industries: ["Business & Consumer Services"],
    rationale: "Closest broad service-business category in the Damodaran industry list.",
  },
  food_beverage: {
    label: "Food & Beverage",
    industries: [
      "Beverage (Alcoholic)",
      "Beverage (Soft)",
      "Food Processing",
      "Food Wholesalers",
      "Restaurant/Dining",
    ],
    rationale:
      "Blends production, wholesale, beverage, and dining because AYAM's category spans the full food-and-beverage chain.",
  },
  software_saas: {
    label: "Software / SaaS",
    industries: ["Software (Internet)", "Software (System & Application)"],
    rationale:
      "Uses internet and system/application software; entertainment software is excluded as a different business model.",
  },
  manufacturing: {
    label: "Manufacturing",
    industries: ["Machinery"],
    rationale:
      "Machinery is used as the broadest practical operating-manufacturer proxy; users need a formal appraisal for specialist manufacturing.",
  },
  agency_marketing: {
    label: "Agency / Marketing",
    industries: ["Advertising"],
    rationale: "Advertising is the closest direct match for marketing and creative agencies.",
  },
  healthcare_services: {
    label: "Healthcare Services",
    industries: ["Healthcare Support Services", "Hospitals/Healthcare Facilities"],
    rationale:
      "Blends healthcare support and care facilities while excluding product and biotechnology companies.",
  },
  construction_trades: {
    label: "Construction / Trades",
    industries: ["Engineering/Construction", "Construction Supplies"],
    rationale:
      "Blends project-based construction with its closely related trade-and-supply base.",
  },
};
