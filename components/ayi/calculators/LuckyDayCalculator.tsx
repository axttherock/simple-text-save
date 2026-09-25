"use client";

import { useState } from "react";

import { NumberInput } from "@/components/ayi";
import type { AyiNumericValue } from "@/components/ayi/types";
import {
  EMPTY_NUMBER,
  LiveResult,
  formatMoney,
  isReadyNumber,
  tryCalculation,
} from "@/components/ayi/calculators/shared";
import { luckyDay } from "@/lib/ayi/luckyDay";

export default function LuckyDayCalculator() {
  const [bestDay, setBestDay] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const [normalDay, setNormalDay] = useState<AyiNumericValue>(EMPTY_NUMBER);
  const ready = isReadyNumber(bestDay) && isReadyNumber(normalDay);
  const calculation = ready
    ? tryCalculation(() => luckyDay({ bestDay, normalDay }))
    : { output: null, error: null };

  return (
    <div className="ayi-calculator-workspace">
      <section className="ayi-form-card" aria-labelledby="ayi-inputs-heading">
        <div className="ayi-form-heading">
          <p className="label">Your sales days</p>
          <h2 id="ayi-inputs-heading">Compare the high with the usual</h2>
        </div>
        <NumberInput
          id="ayi-lucky-best"
          label="What's the best single day you can remember?"
          value={bestDay.value}
          source={bestDay.source}
          onChange={setBestDay}
          prefix="$"
          step={0.01}
          estimate={500}
        />
        <NumberInput
          id="ayi-lucky-normal"
          label="What's a normal day like?"
          value={normalDay.value}
          source={normalDay.source}
          onChange={setNormalDay}
          prefix="$"
          step={0.01}
          estimate={300}
        />
      </section>

      <LiveResult
        output={calculation.output}
        error={calculation.error}
        provenance={
          ready
            ? [
                { label: "Best day", value: formatMoney(bestDay.value), source: bestDay.source },
                { label: "Normal day", value: formatMoney(normalDay.value), source: normalDay.source },
              ]
            : []
        }
        figures={
          calculation.output && ready
            ? [{ label: "Best day compared with normal", value: `${calculation.output.result.luckyMultiple}×` }]
            : []
        }
        methodology="Run-Rate Anomaly Detection (differentiating transient revenue windfalls via 1.5x baseline threshold)"
        explanation={
          calculation.output && ready
            ? `We divided your ${formatMoney(bestDay.value)} best day by your ${formatMoney(normalDay.value)} normal day. The result is ${calculation.output.result.luckyMultiple} times normal. A bigger gap means the best day is more likely to be a one-off, so the normal day is safer for planning prices and stock.`
            : undefined
        }
      />
    </div>
  );
}
