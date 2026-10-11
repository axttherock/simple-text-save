"use client";

import { useState, type ComponentType } from "react";
import OwlMascot from "@/components/OwlMascot";
import AyoChat from "@/components/AyoChat";
import StrategyKernelBuilder from "@/components/ayo/StrategyKernelBuilder";
import DecisionPressureTest from "@/components/ayo/DecisionPressureTest";
import CanISafelyBorrowCalculator from "@/components/ayi/calculators/CanISafelyBorrowCalculator";
import EggsInOneBasketCalculator from "@/components/ayi/calculators/EggsInOneBasketCalculator";
import LuckyDayCalculator from "@/components/ayi/calculators/LuckyDayCalculator";
import SafeTakeHomeCalculator from "@/components/ayi/calculators/SafeTakeHomeCalculator";
import SellOrKeepPushingCalculator from "@/components/ayi/calculators/SellOrKeepPushingCalculator";
import ShouldIBuyThisCalculator from "@/components/ayi/calculators/ShouldIBuyThisCalculator";
import WhoElseDoesThisAffectCalculator from "@/components/ayi/calculators/WhoElseDoesThisAffectCalculator";
import FocusFinder from "@/components/ayi/FocusFinder";
import ValuationEstimator from "@/components/ayi/ValuationEstimator";
import { AYI_CALCULATORS, type AyiCalculatorSlug } from "@/lib/ayi/catalog";
import type { ValuationDataset } from "@/lib/valuation/types";

const FORMS: Record<Exclude<AyiCalculatorSlug, "valuation-estimator">, ComponentType> = {
  "should-i-buy-this": ShouldIBuyThisCalculator,
  "can-i-safely-borrow": CanISafelyBorrowCalculator,
  "safe-take-home": SafeTakeHomeCalculator,
  "who-else-does-this-affect": WhoElseDoesThisAffectCalculator,
  "eggs-in-one-basket": EggsInOneBasketCalculator,
  "was-that-a-lucky-day": LuckyDayCalculator,
  "sell-or-keep-pushing": SellOrKeepPushingCalculator,
  "focus-finder": FocusFinder,
};

export default function FrontBench({ dataset }: { dataset: ValuationDataset }) {
  const [slug, setSlug] = useState<AyiCalculatorSlug>("should-i-buy-this");
  const [test, setTest] = useState<"kernel" | "pressure">("kernel");
  const active = AYI_CALCULATORS.find((item) => item.slug === slug)!;
  const Form = slug === "valuation-estimator" ? null : FORMS[slug];

  return (
    <div className="bench">
      <section className="bench-block" aria-labelledby="ayi-why">
        <div className="bench-mark">
          <OwlMascot character="ayi" size={84} ariaHidden={false} />
          <div>
            <p className="desk-kicker">Ayi</p>
            <h3 id="ayi-why">Here because a number should not be a guess.</h3>
          </div>
        </div>
        <p className="desk-copy">
          Ayi does the arithmetic and shows the working. No model is invited to decorate a figure. Pick one question.
          The calculation stays on this page.
        </p>
        <div className="bench-work">
          <div className="bench-picks" role="tablist" aria-label="Ayi calculators">
            {AYI_CALCULATORS.map((calculator, index) => (
              <button
                key={calculator.slug}
                type="button"
                role="tab"
                aria-selected={slug === calculator.slug}
                className={slug === calculator.slug ? "bench-pick is-on" : "bench-pick"}
                onClick={() => setSlug(calculator.slug)}
              >
                <span>0{index + 1}</span>
                {calculator.title}
              </button>
            ))}
          </div>
          <div className="bench-panel" role="tabpanel">
            <p className="desk-kicker">Ayi · {active.title}</p>
            <p className="desk-copy">{active.description}</p>
            {slug === "valuation-estimator" ? <ValuationEstimator dataset={dataset} /> : Form ? <Form /> : null}
          </div>
        </div>
      </section>

      <section className="bench-block" aria-labelledby="tests-why">
        <div className="bench-mark">
          <OwlMascot character="ayo" mood="thinking" size={84} ariaHidden={false} />
          <div>
            <p className="desk-kicker">Ayo · the tests</p>
            <h3 id="tests-why">Here because a tidy story is not a decision.</h3>
          </div>
        </div>
        <p className="desk-copy">
          These two tests slow a confident plan down. One turns a mess into a diagnosis. The other checks the decision
          for sunk cost, unsupported confidence, and false urgency.
        </p>
        <div className="bench-tests">
          <button
            type="button"
            className={test === "kernel" ? "bench-pick is-on" : "bench-pick"}
            onClick={() => setTest("kernel")}
          >
            Strategy Kernel Builder
          </button>
          <button
            type="button"
            className={test === "pressure" ? "bench-pick is-on" : "bench-pick"}
            onClick={() => setTest("pressure")}
          >
            Decision Pressure-Test
          </button>
        </div>
        <div className="bench-panel">
          {test === "kernel" ? <StrategyKernelBuilder /> : <DecisionPressureTest />}
        </div>
      </section>

      <section className="bench-block" aria-labelledby="chat-why">
        <div className="bench-mark">
          <OwlMascot character="ayo" size={84} ariaHidden={false} />
          <div>
            <p className="desk-kicker">Ayo</p>
            <h3 id="chat-why">Here because the question is not one sum.</h3>
          </div>
        </div>
        <p className="desk-copy">
          Use the box when the decision will not fit a calculator. Ayo walks it with you and says when it does not
          know. It does not sign for you.
        </p>
        <div className="bench-panel">
          <AyoChat />
        </div>
      </section>
    </div>
  );
}
