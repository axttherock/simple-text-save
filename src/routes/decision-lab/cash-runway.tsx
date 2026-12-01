import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { runway } from "@/lib/calculators";
import { CalcPage, type CalcField } from "@/components/calc-page";
import { fmt, monthText } from "@/lib/format";

export const Route = createFileRoute("/decision-lab/cash-runway")({
  component: Page,
  head: () =>
    pageHead({
      title: "Cash runway calculator · AYAM Strategies",
      description: "How many months until cash falls below the level you want to keep? Base case, revenue 20% lower, and a table by revenue level.",
      path: "/decision-lab/cash-runway",
    }),
});

const FIELDS: CalcField[] = [
  { id: "cash", label: "Cash available today", hint: "0 or more.", min: 0, max: 1e10, initial: 120000 },
  { id: "monthlyRevenue", label: "Monthly revenue (cash in)", hint: "0 or more.", min: 0, max: 1e10, initial: 40000 },
  { id: "monthlyCosts", label: "Monthly costs (cash out)", hint: "All costs and loan payments. 0 or more.", min: 0, max: 1e10, initial: 50000 },
  { id: "monthlyGrowthPct", label: "Revenue change per month", suffix: "%", hint: "Negative if falling. −50 to 50.", min: -50, max: 50, initial: 0 },
  { id: "buffer", label: "Minimum cash to keep", hint: "Your safety floor. 0 or more.", min: 0, max: 1e10, initial: 20000 },
];

const compute = (v: Record<string, number>) => {
  const r = runway({ cash: v.cash, monthlyRevenue: v.monthlyRevenue, monthlyCosts: v.monthlyCosts, monthlyGrowthPct: v.monthlyGrowthPct, buffer: v.buffer });
  const months = (m: number | null) => (m === null ? "More than 60" : String(m));
  return {
    headline:
      r.base === null
        ? "Cash does not fall below your floor within 60 months at these numbers."
        : r.base === 0
          ? "Cash is already below the minimum you want to keep."
          : `Cash falls below your floor in month ${r.base}.`,
    stats: [
      ["Cash burned this month", r.burnNow > 0 ? fmt(r.burnNow) : "None"],
      ["Runway", monthText(r.base)],
      ["Runway if revenue is 20% lower", monthText(r.downside)],
      ["Safety floor", fmt(v.buffer)],
    ] as [string, string][],
    table: {
      caption: "Runway by revenue level",
      head: ["Revenue level", "Months until cash falls below the floor"],
      rows: r.table.map((t) => [`${Math.round(t.revenueFactor * 100)}% of today`, months(t.months)]),
    },
    note: "Stop rule to write down: decide now what you will cut, and when, if runway drops below six months.",
  };
};

function Page() {
  useI18nStart();
  return (
    <CalcPage
      crumb="Cash runway"
      title="How long will the cash last?"
      lead="Months until cash falls below the minimum you want to keep, at today's revenue and at lower revenue."
      fields={FIELDS}
      compute={compute}
      formulas={[
        "Revenue in month m = monthly revenue × (1 + change %)^(m − 1).",
        "Cash after month m = cash before + revenue − costs.",
        "Runway = first month in which cash falls below the safety floor.",
      ]}
      assumptions={["Costs stay flat.", "Downside: revenue 20% lower every month.", "Horizon: 60 months."]}
      limitations={["It works on cash, not profit: use cash in and cash out, including loan payments and tax.", "It does not model seasonality, late payments or one-off costs."]}
      related={<li><Link to="/decisions/$slug" params={{ slug: "should-i-take-a-business-loan" }}>Guide: should I take a business loan?</Link></li>}
    />
  );
}
