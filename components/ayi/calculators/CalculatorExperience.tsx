"use client";

import Link from "next/link";

import ToolIcon from "@/components/ToolIcon";
import AyiUsageAnalytics from "@/components/ayi/AyiUsageAnalytics";
import CanISafelyBorrowCalculator from "@/components/ayi/calculators/CanISafelyBorrowCalculator";
import EggsInOneBasketCalculator from "@/components/ayi/calculators/EggsInOneBasketCalculator";
import LuckyDayCalculator from "@/components/ayi/calculators/LuckyDayCalculator";
import SafeTakeHomeCalculator from "@/components/ayi/calculators/SafeTakeHomeCalculator";
import SellOrKeepPushingCalculator from "@/components/ayi/calculators/SellOrKeepPushingCalculator";
import ShouldIBuyThisCalculator from "@/components/ayi/calculators/ShouldIBuyThisCalculator";
import WhoElseDoesThisAffectCalculator from "@/components/ayi/calculators/WhoElseDoesThisAffectCalculator";
import FocusFinder from "@/components/ayi/FocusFinder";
import ValuationEstimator from "@/components/ayi/ValuationEstimator";
import { CalculatorFooter } from "@/components/ayi/calculators/shared";
import {
  getAyiCalculator,
  type AyiCalculatorSlug,
} from "@/lib/ayi/catalog";
import type { ValuationDataset } from "@/lib/valuation/types";

const CALCULATORS: Record<AyiCalculatorSlug, React.ComponentType> = {
  "should-i-buy-this": ShouldIBuyThisCalculator,
  "can-i-safely-borrow": CanISafelyBorrowCalculator,
  "safe-take-home": SafeTakeHomeCalculator,
  "who-else-does-this-affect": WhoElseDoesThisAffectCalculator,
  "eggs-in-one-basket": EggsInOneBasketCalculator,
  "was-that-a-lucky-day": LuckyDayCalculator,
  "sell-or-keep-pushing": SellOrKeepPushingCalculator,
  "focus-finder": FocusFinder,
  "valuation-estimator": () => null,
};

interface CalculatorExperienceProps {
  slug: AyiCalculatorSlug;
  valuationDataset?: ValuationDataset;
}

export default function CalculatorExperience({ slug, valuationDataset }: CalculatorExperienceProps) {
  const calculator = getAyiCalculator(slug);
  const Calculator = CALCULATORS[slug];

  return (
    <main className="shell ayi-calculator-shell">
      <nav className="ayi-nav">
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
          <Link href="/">← Back to Ayam</Link>
          <span style={{ color: "var(--line-strong)" }} aria-hidden="true">·</span>
          <Link href="/meet-ayi">All Ayi calculators</Link>
        </div>
        <span className="mono-fine">No AI · Nothing is uploaded</span>
      </nav>

      <header className="ayi-page-heading enter">
        <span className="ayi-page-icon" aria-hidden="true">
          <ToolIcon src={calculator.iconSrc} sizes="72px" />
        </span>
        <div>
          <p className="label">Ayi&apos;s simple calculator</p>
          <h1>{calculator.title}</h1>
          <p>{calculator.description}</p>
        </div>
      </header>

      <AyiUsageAnalytics calculator={slug}>
        {slug === "valuation-estimator" && valuationDataset ? (
          <ValuationEstimator dataset={valuationDataset} />
        ) : (
          <Calculator />
        )}
      </AyiUsageAnalytics>
      <CalculatorFooter />
    </main>
  );
}
