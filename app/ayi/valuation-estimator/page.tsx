import type { Metadata } from "next";

import CalculatorExperience from "@/components/ayi/calculators/CalculatorExperience";
import { loadStoredValuationDataset } from "@/lib/valuation/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Valuation Estimator | Ayi by AYAM",
  description: "Estimate a directional business-value range from sourced, transparent multiples.",
};

export default async function ValuationEstimatorPage() {
  const dataset = await loadStoredValuationDataset();
  return <CalculatorExperience slug="valuation-estimator" valuationDataset={dataset} />;
}
