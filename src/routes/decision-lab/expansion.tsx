import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { expansion } from "@/lib/calculators";
import { CalcPage, type CalcField } from "@/components/calc-page";
import { fmt, monthText } from "@/lib/format";

export const Route = createFileRoute("/decision-lab/expansion")({
  component: Page,
  head: () =>
    pageHead({
      title: "Expansion feasibility calculator · AYAM Strategies",
      description: "Will a new location or line pay back? Revenue needed, payback month and cash needed, net of sales moved from existing sites, with a downside case.",
      path: "/decision-lab/expansion",
    }),
});

const FIELDS: CalcField[] = [
  { id: "upfront", label: "Upfront investment", hint: "Fit-out, equipment, deposits. 0 or more.", min: 0, max: 1e10, initial: 150000 },
  { id: "monthlyFixed", label: "Fixed costs of the new site per month", hint: "Rent, staff, utilities. 0 or more.", min: 0, max: 1e9, initial: 25000 },
  { id: "monthlyRevenue", label: "Monthly revenue once established", hint: "0 or more.", min: 0, max: 1e10, initial: 60000 },
  { id: "grossMarginPct", label: "Gross margin", suffix: "%", hint: "What you keep after direct costs. 0 to 100.", min: 0, max: 100, initial: 60 },
  { id: "rampMonths", label: "Months to become established", suffix: "months", hint: "0 to 36.", min: 0, max: 36, initial: 6 },
  { id: "cannibalisationPct", label: "Share of sales moved from existing sites", suffix: "%", hint: "Sales that are not new to the business. 0 to 100.", min: 0, max: 100, initial: 15 },
];

const compute = (v: Record<string, number>) => {
  const e = expansion({ upfront: v.upfront, monthlyFixed: v.monthlyFixed, monthlyRevenue: v.monthlyRevenue, grossMarginPct: v.grossMarginPct, rampMonths: v.rampMonths, cannibalisationPct: v.cannibalisationPct });
  return {
    headline:
      e.revenueNeeded === null
        ? "Unavailable: with no margin kept on new sales, the site cannot cover any fixed cost."
        : `The site needs ${fmt(e.revenueNeeded)} of monthly revenue just to cover its own fixed costs.`,
    stats: [
      ["New profit per month once established", fmt(e.incrementalProfitAtMaturity)],
      ["Pays back", monthText(e.base.month)],
      ["Pays back, downside", monthText(e.downside.month)],
      ["Cash needed before payback", fmt(e.base.cashNeeded)],
      ["Cash needed, downside", fmt(e.downside.cashNeeded)],
    ] as [string, string][],
    note: "Stop rule to write down: if the site is below the revenue it needs by the end of the ramp-up, stop investing further and review.",
  };
};

function Page() {
  useI18nStart();
  return (
    <CalcPage
      crumb="Expansion"
      title="Will a new location pay back?"
      lead="For a second site, a new line or a new market: the revenue it must reach, when it pays back, and how much cash it needs, counting only sales that are new to the business."
      fields={FIELDS}
      compute={compute}
      formulas={[
        "Profit kept per unit of revenue = gross margin × (1 − share moved from existing sites).",
        "New profit in month m = revenue × share of maturity reached × profit kept − fixed costs.",
        "Revenue needed = fixed costs ÷ profit kept per unit of revenue.",
      ]}
      assumptions={["Revenue rises in a straight line to maturity.", "Downside: revenue 30% lower and a ramp-up 50% longer.", "Horizon: 60 months."]}
      limitations={["Demand at the new site is your estimate: test it small first.", "It ignores tax, financing costs and the management time the new site takes."]}
      related={
        <>
          <li><Link to="/decisions/$slug" params={{ slug: "should-i-open-a-second-location" }}>Guide: should I open a second location?</Link></li>
          <li><Link to="/break-even">Break-even calculator</Link></li>
        </>
      }
    />
  );
}
