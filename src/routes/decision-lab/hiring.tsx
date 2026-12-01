import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { hiring } from "@/lib/calculators";
import { CalcPage, type CalcField } from "@/components/calc-page";
import { fmt, monthText } from "@/lib/format";

export const Route = createFileRoute("/decision-lab/hiring")({
  component: Page,
  head: () =>
    pageHead({
      title: "Hiring feasibility calculator · AYAM Strategies",
      description: "Can a new hire pay for itself? Monthly cost, the gross profit the role must add, payback month and cash needed, with a downside case.",
      path: "/decision-lab/hiring",
    }),
});

const FIELDS: CalcField[] = [
  { id: "annualSalary", label: "Annual salary", hint: "Before tax. 0 to 10,000,000.", min: 0, max: 10_000_000, initial: 60000 },
  { id: "onCostPct", label: "Employer costs on top of salary", suffix: "%", hint: "Payroll taxes, benefits, tools. 0 to 200.", min: 0, max: 200, initial: 20 },
  { id: "hiringCost", label: "One-off hiring cost", hint: "Recruiting, equipment, training. 0 or more.", min: 0, max: 10_000_000, initial: 6000 },
  { id: "rampMonths", label: "Months to full productivity", suffix: "months", hint: "0 to 36.", min: 0, max: 36, initial: 3 },
  { id: "monthlyGrossProfit", label: "Gross profit the hire adds per month at full speed", hint: "Revenue they bring or free up, minus its direct costs. 0 or more.", min: 0, max: 10_000_000, initial: 8000 },
];

const compute = (v: Record<string, number>) => {
  const h = hiring({ annualSalary: v.annualSalary, onCostPct: v.onCostPct, hiringCost: v.hiringCost, rampMonths: v.rampMonths, monthlyGrossProfit: v.monthlyGrossProfit });
  return {
    headline:
      h.netAtFull > 0
        ? `At full speed the role adds ${fmt(h.netAtFull)} a month after its own cost.`
        : `At full speed the role costs ${fmt(-h.netAtFull)} a month more than it adds.`,
    stats: [
      ["Fully loaded cost per month", fmt(h.monthlyCost)],
      ["Gross profit needed to cover it", fmt(h.grossProfitNeeded)],
      ["Pays back", monthText(h.base.month)],
      ["Pays back, downside", monthText(h.downside.month)],
      ["Cash needed before payback", fmt(h.base.cashNeeded)],
      ["Cash needed, downside", fmt(h.downside.cashNeeded)],
    ] as [string, string][],
    note: "Stop rule to write down: if the role is not adding the gross profit needed by the end of the ramp-up, review it.",
  };
};

function Page() {
  useI18nStart();
  return (
    <CalcPage
      crumb="Hiring"
      title="Can this hire pay for itself?"
      lead="For a key hire made ahead of revenue: what the role costs each month, the gross profit it must add, and when it pays back, including a downside case."
      fields={FIELDS}
      compute={compute}
      formulas={[
        "Monthly cost = annual salary × (1 + employer costs %) ÷ 12.",
        "Gross profit in month m = gross profit at full speed × the share of full productivity reached (rising evenly over the ramp-up).",
        "Payback = first month when the running total (minus the one-off cost) is back to zero and that month is not losing money.",
      ]}
      assumptions={["Productivity rises in a straight line to full speed.", "Downside: 30% less gross profit and a ramp-up 50% longer.", "Horizon: 60 months."]}
      limitations={["It does not estimate how much gross profit the hire will really add: that number is yours, and the most important one.", "It ignores tax, notice periods and the time others spend training the hire."]}
      related={<li><Link to="/decisions/$slug" params={{ slug: "should-i-hire-full-time" }}>Guide: should I hire full time?</Link></li>}
    />
  );
}
