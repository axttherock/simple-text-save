"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import Disclaimer from "@/components/Disclaimer";
import { OwlReaction } from "@/components/ayi";
import AnimatedValue from "@/components/ayi/AnimatedValue";
import { useAyiUsageAnalytics } from "@/components/ayi/AyiUsageAnalytics";
import type { AyiNumericValue, AyiValueSource } from "@/components/ayi/types";
import type { AyiCalculatorOutput, SourcedNumber } from "@/lib/ayi/types";

export const EMPTY_NUMBER: AyiNumericValue = { value: null, source: null };

export interface ProvenanceItem {
  label: string;
  value: string;
  source: AyiValueSource;
}

export interface ResultFigure {
  label: string;
  value: string;
}

export function isReadyNumber(value: AyiNumericValue): value is SourcedNumber {
  return value.value !== null && value.source !== null;
}

export function tryCalculation<TResult>(
  calculate: () => AyiCalculatorOutput<TResult>,
): { output: AyiCalculatorOutput<TResult> | null; error: string | null } {
  try {
    return { output: calculate(), error: null };
  } catch (error) {
    return {
      output: null,
      error: error instanceof Error ? error.message : "Check the numbers and try again.",
    };
  }
}

export function formatMoney(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

const SOURCE_LABELS: Record<AyiValueSource, string> = {
  user: "Your number",
  estimated: "Ayi's estimate",
  itemized: "Added from your list",
};

interface LiveResultProps<TResult> {
  output: AyiCalculatorOutput<TResult> | null;
  error?: string | null;
  provenance: ProvenanceItem[];
  figures?: ResultFigure[];
  explanation?: string;
  caution?: string;
  methodology?: string;
}

export function LiveResult<TResult>({
  output,
  error = null,
  provenance,
  figures = [],
  explanation,
  caution,
  methodology,
}: LiveResultProps<TResult>) {
  const { markCompleted, markExplanationExpanded, markAdvisoryCtaClicked } =
    useAyiUsageAnalytics();

  const [displayedOutput, setDisplayedOutput] = useState<AyiCalculatorOutput<TResult> | null>(output);
  const [isThinking, setIsThinking] = useState(false);

  /* The displayed result deliberately lags the calculated output to show a short thinking state. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!output) {
      setDisplayedOutput(null);
      setIsThinking(false);
      return;
    }

    // Brief 450ms considered thinking animation before displaying result
    setIsThinking(true);
    const timer = setTimeout(() => {
      setDisplayedOutput(output);
      setIsThinking(false);
      markCompleted();
    }, 450);

    return () => clearTimeout(timer);
  }, [output, markCompleted]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (error) {
    return (
      <section className="ayi-validation-result" aria-label="Input needs attention">
        <OwlReaction
          mood="worried"
          heading="Ayi needs one number fixed"
          message={`${error} Once that is fixed, the answer will update straight away.`}
        />
      </section>
    );
  }

  if (!displayedOutput && isThinking) {
    return (
      <section className="ayi-live-result" aria-live="polite">
        <OwlReaction
          mood="thinking"
          heading="Ayi is working this through..."
          message="Applying the framework and checking the numbers..."
        />
      </section>
    );
  }

  if (!displayedOutput) {
    return (
      <section className="ayi-result-empty" aria-live="polite">
        <p className="label">Ayi is ready</p>
        <p>Fill in the questions above and your answer will appear here instantly.</p>
      </section>
    );
  }

  return (
    <section className="ayi-live-result" aria-label="Your live result">
      <OwlReaction mood={displayedOutput.mood} message={displayedOutput.message} />

      {figures.length > 0 && (
        <dl className="ayi-result-figures">
          {figures.map((figure) => (
            <div key={figure.label}>
              <dt>{figure.label}</dt>
              <dd>
                <AnimatedValue value={figure.value} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {methodology && (
        <div className="ayi-methodology-tag" aria-label="Analytical methodology">
          <span aria-hidden="true">📐</span>
          <span><strong>Methodology:</strong> {methodology}</span>
        </div>
      )}

      {explanation && (
        <details
          className="ayi-math-disclosure"
          onToggle={(event) => {
            if (event.currentTarget.open) markExplanationExpanded();
          }}
        >
          <summary>How Ayi worked this out</summary>
          <div>
            <p>{explanation}</p>
          </div>
        </details>
      )}

      <section className="ayi-provenance" aria-labelledby="ayi-provenance-heading">
        <div>
          <p className="label" id="ayi-provenance-heading">
            Numbers behind this answer
          </p>
          <p className="ayi-field-help">You can always see what came from you and what was estimated.</p>
        </div>
        <ul>
          {provenance.map((item) => (
            <li key={item.label}>
              <span>
                <strong>{item.label}</strong>
                <small>{item.value}</small>
              </span>
              <span className={`ayi-source-badge ayi-source-badge-${item.source}`}>
                {item.source === "estimated" && <span aria-hidden="true">~ </span>}
                {SOURCE_LABELS[item.source]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {caution && <p className="ayi-result-caution">{caution}</p>}

      <aside className="ayi-next-step" aria-labelledby="ayi-next-step-heading">
        <div>
          <p className="label">Want a deeper second opinion?</p>
          <h2 id="ayi-next-step-heading">Take the numbers into a real conversation.</h2>
          <p>
            Ayo can help you question the assumptions, think through the risks, and choose a practical
            next move.
          </p>
        </div>
        <Link
          className="btn btn-primary btn-inline"
          href="/meet-ayo"
          onClick={markAdvisoryCtaClicked}
        >
          Talk it through with Ayo
        </Link>
      </aside>
    </section>
  );
}

export function CalculatorFooter() {
  return <Disclaimer variant="ayi" />;
}
