"use client";

import { useEffect, useState, type ComponentType } from "react";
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

type Mode = "calculate" | "test" | "talk";

const MODES: { id: Mode; name: string; line: string }[] = [
  { id: "calculate", name: "Calculate", line: "A number, with the working shown." },
  { id: "test", name: "Test", line: "A plan, checked before you trust it." },
  { id: "talk", name: "Talk", line: "A question that will not fit a sum." },
];

export default function FrontBench({ dataset }: { dataset: ValuationDataset }) {
  const [mode, setMode] = useState<Mode>("calculate");

  useEffect(() => {
    const apply = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "calculate" || hash === "test" || hash === "talk") setMode(hash);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);
  const [slug, setSlug] = useState<AyiCalculatorSlug>("should-i-buy-this");
  const [test, setTest] = useState<"kernel" | "pressure">("kernel");
  const active = AYI_CALCULATORS.find((item) => item.slug === slug)!;
  const Form = slug === "valuation-estimator" ? null : FORMS[slug];

  return (
    <div className="bench" id="instruments">
      <div className="bench-modes" role="tablist" aria-label="How to start">
        {MODES.map((item) => (
          <button
            key={item.id}
            id={item.id}
            type="button"
            role="tab"
            aria-selected={mode === item.id}
            className={mode === item.id ? "bench-mode is-on" : "bench-mode"}
            onClick={() => {
              setMode(item.id);
              window.history.replaceState(null, "", `#${item.id}`);
            }}
          >
            <OwlMascot character={item.id === "calculate" ? "ayi" : "ayo"} size={56} />
            <span>
              <strong>{item.id === "calculate" ? "Ayi" : "Ayo"} · {item.name}</strong>
              {item.line}
            </span>
          </button>
        ))}
      </div>

      {mode === "calculate" && (
        <section className="bench-block" aria-labelledby="ayi-why">
          <h3 id="ayi-why">Pick one question. The calculation stays here.</h3>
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
              <p className="desk-kicker">{active.title}</p>
              <p className="desk-copy">{active.description}</p>
              {slug === "valuation-estimator" ? <ValuationEstimator dataset={dataset} /> : Form ? <Form /> : null}
            </div>
          </div>
        </section>
      )}

      {mode === "test" && (
        <section className="bench-block" aria-labelledby="tests-why">
          <h3 id="tests-why">Choose the test that matches the doubt.</h3>
          <div className="bench-tests" role="tablist" aria-label="Ayo tests">
            <button
              type="button"
              role="tab"
              aria-selected={test === "kernel"}
              className={test === "kernel" ? "bench-pick is-on" : "bench-pick"}
              onClick={() => setTest("kernel")}
            >
              <strong>Strategy Kernel</strong>
              Turn a mess into a diagnosis, a policy, and the next actions.
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={test === "pressure"}
              className={test === "pressure" ? "bench-pick is-on" : "bench-pick"}
              onClick={() => setTest("pressure")}
            >
              <strong>Pressure-Test</strong>
              Look for sunk cost, unsupported confidence, and false urgency.
            </button>
          </div>
          <div className="bench-panel" role="tabpanel">
            {test === "kernel" ? <StrategyKernelBuilder /> : <DecisionPressureTest />}
          </div>
        </section>
      )}

      {mode === "talk" && (
        <section className="bench-block" aria-labelledby="chat-why">
          <h3 id="chat-why">Say it plainly. Ayo will not invent what it does not know.</h3>
          <div className="bench-panel">
            <AyoChat />
          </div>
        </section>
      )}
    </div>
  );
}
