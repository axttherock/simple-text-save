import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CalculatorExperience from "@/components/ayi/calculators/CalculatorExperience";
import {
  AYI_CALCULATORS,
  getAyiCalculator,
  isAyiCalculatorSlug,
} from "@/lib/ayi/catalog";

interface CalculatorPageProps {
  params: Promise<{ calculator: string }>;
}

export function generateStaticParams() {
  return AYI_CALCULATORS.filter(({ slug }) => slug !== "valuation-estimator").map(({ slug }) => ({
    calculator: slug,
  }));
}

export async function generateMetadata({ params }: CalculatorPageProps): Promise<Metadata> {
  const { calculator: calculatorSlug } = await params;
  if (!isAyiCalculatorSlug(calculatorSlug)) return {};
  const calculator = getAyiCalculator(calculatorSlug);
  return {
    title: `${calculator.title} | Ayi by AYAM`,
    description: calculator.description,
  };
}

export default async function CalculatorPage({ params }: CalculatorPageProps) {
  const { calculator } = await params;
  if (!isAyiCalculatorSlug(calculator)) notFound();
  return <CalculatorExperience slug={calculator} />;
}
