import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { pricing } from "@/lib/calculators";
import { CalcPage, type CalcField } from "@/components/calc-page";
import { fmt, pct } from "@/lib/format";

export const Route = createFileRoute("/decision-lab/pricing-impact")({
  component: Page,
  head: () =>
    pageHead({
      title: "Pricing impact simulator · AYAM Strategies",
      description: "What a price change does to monthly contribution, the most volume you can lose before it stops paying, and a table by volume change.",
      path: "/decision-lab/pricing-impact",
    }),
});

const FIELDS: CalcField[] = [
  { id: "price", label: "Price per unit today", hint: "Above 0.", min: 0.01, max: 1e9, initial: 100 },
  { id: "variableCost", label: "Variable cost per unit", hint: "Materials, delivery, card fees. 0 or more.", min: 0, max: 1e9, initial: 60 },
  { id: "monthlyUnits", label: "Units sold per month", hint: "0 or more.", min: 0, max: 1e9, initial: 1000 },
  { id: "priceChangePct", label: "Price change", suffix: "%", hint: "−90 to 200.", min: -90, max: 200, initial: 8 },
  { id: "volumeChangePct", label: "Expected change in units sold", suffix: "%", hint: "Your best guess. −100 to 200.", min: -100, max: 200, initial: -5 },
];

const compute = (v: Record<string, number>) => {
  const p = pricing({ price: v.price, variableCost: v.variableCost, monthlyUnits: v.monthlyUnits, priceChangePct: v.priceChangePct, volumeChangePct: v.volumeChangePct });
  const valid = p.newContribution !== null;
  const change = valid ? p.newContribution! - p.origContribution : NaN;
  return {
    headline: !valid
      ? "Unavailable: the price must stay above the variable cost per unit, before and after the change."
      : change >= 0
        ? `Monthly contribution rises by ${fmt(change)} at your expected volume.`
        : `Monthly contribution falls by ${fmt(-change)} at your expected volume.`,
    stats: [
      ["New price", valid ? p.newPrice.toFixed(2) : "Unavailable"],
      ["Contribution today", fmt(p.origContribution)],
      ["Contribution after the change", valid ? fmt(p.newContribution!) : "Unavailable"],
      ["Downside: 10 points less volume", valid ? fmt(p.downsideContribution!) : "Unavailable"],
      p.maxVolumeLoss !== null ? ["Most volume you can lose", pct(p.maxVolumeLoss)] : ["Extra volume needed to stand still", pct(p.volumeNeeded)],
    ] as [string, string][],
    table: valid
      ? {
          caption: "Contribution by change in units sold",
          head: ["Change in units sold", "Monthly contribution", "Versus today"],
          rows: p.table.map((t) => [`${t.volumePct > 0 ? "+" : ""}${t.volumePct}%`, fmt(t.contribution), `${t.change >= 0 ? "+" : ""}${fmt(t.change)}`]),
        }
      : undefined,
    note: "Rollback rule to write down: if repeat orders fall more than the volume you can lose within six weeks, roll part of the change back.",
  };
};

function Page() {
  useI18nStart();
  return (
    <CalcPage
      crumb="Pricing impact"
      title="What will a price change do to profit?"
      lead="Monthly contribution before and after a price change, the most volume you can afford to lose, and how the answer moves with volume."
      fields={FIELDS}
      compute={compute}
      formulas={[
        "Contribution per unit = price − variable cost per unit.",
        "New contribution = units × (1 + volume change) × (new price − variable cost).",
        "Most volume you can lose (price rise) = 1 − today's unit contribution ÷ new unit contribution.",
        "Extra volume needed (price cut) = today's unit contribution ÷ new unit contribution − 1.",
      ]}
      assumptions={["Fixed costs do not change with the price.", "Downside: units sold 10 percentage points below your expectation."]}
      limitations={["It cannot tell you how customers will react: the volume change is your estimate, and it decides the answer.", "It treats all customers alike; a real review looks at segments."]}
      related={<li><Link to="/decisions/$slug" params={{ slug: "should-i-raise-my-prices" }}>Guide: should I raise my prices?</Link></li>}
    />
  );
}
