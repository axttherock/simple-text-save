import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart, useLang } from "@/lib/i18n/use";
import { t } from "@/lib/i18n/runtime";
import { breakEven, HORIZON, type Verdict } from "@/lib/break-even";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { GUIDES } from "@/lib/decision-guides";

export const Route = createFileRoute("/break-even")({
  component: BreakEvenPage,
  head: () =>
    pageHead({
      title: "Free break-even calculator: can I afford this? · AYAM Strategies",
      description:
        "Free calculator for owners: see the month a lease, hire, loan, purchase or new location pays for itself, how much cash it needs, and what happens if sales come in 30% lower.",
      path: "/break-even",
    }),
});

type Field = "upfront" | "monthlyCost" | "monthlySales" | "margin" | "rampMonths" | "cushion";

const FIELDS: { id: Field; label: string; hint: string; suffix?: string }[] = [
  { id: "upfront", label: "One-time cost up front", hint: "Fit-out, deposit, equipment, hiring fees. Use 0 if none." },
  { id: "monthlyCost", label: "New cost every month", hint: "Rent, salary with taxes, loan payment, software." },
  { id: "monthlySales", label: "Extra sales per month, once at full speed", hint: "Your honest guess, before costs." },
  { id: "margin", label: "Share of each sale you keep", hint: "After stock, materials and other direct costs.", suffix: "%" },
  { id: "rampMonths", label: "Months to reach full speed", hint: "New places and new hires rarely start at 100%.", suffix: "months" },
  { id: "cushion", label: "Cash you can set aside for this", hint: "Optional. Leave blank if you are not sure.", },
];

const DEFAULTS: Record<Field, string> = {
  upfront: "30,000",
  monthlyCost: "4,200",
  monthlySales: "12,000",
  margin: "60",
  rampMonths: "6",
  cushion: "",
};

const VERDICT: Record<Verdict, string> = {
  go: "Looks workable",
  wait: "Wait, test first",
  stop: "Stop, not on these numbers",
};

const num = (s: string) => {
  const n = Number(s.replace(/[\s,]/g, ""));
  return Number.isFinite(n) ? n : NaN;
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const monthText = (m: number | null) => (m === null ? t("Not within {years} years", { years: HORIZON / 12 }) : t("Month {n}", { n: m }));

function BreakEvenPage() {
  useI18nStart();
  useLang(); // re-render the templated results when the language changes
  const [values, setValues] = useState(DEFAULTS);

  const parsed = useMemo(() => {
    const v = Object.fromEntries(Object.entries(values).map(([k, s]) => [k, num(s)])) as Record<Field, number>;
    const bad = (["upfront", "monthlyCost", "monthlySales", "margin", "rampMonths"] as Field[]).filter(
      (k) => Number.isNaN(v[k]) || v[k] < 0,
    );
    if (v.margin > 100 || v.margin <= 0) bad.push("margin");
    if (v.rampMonths < 1 || v.rampMonths > 36) bad.push("rampMonths");
    return { v, bad: new Set(bad) };
  }, [values]);

  const result = useMemo(() => {
    if (parsed.bad.size) return null;
    const { v } = parsed;
    return breakEven({
      upfront: v.upfront,
      monthlyCost: v.monthlyCost,
      monthlySales: v.monthlySales,
      margin: v.margin / 100,
      rampMonths: v.rampMonths,
      cushion: Number.isNaN(v.cushion) || values.cushion.trim() === "" ? undefined : v.cushion,
    });
  }, [parsed, values.cushion]);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <p className="ob-kicker">Free tool</p>
        <h1 className="sp-h1">Can I afford this? A free break-even calculator.</h1>
        <p className="ob-lead sp-lead">
          For a lease, a new hire, a loan, a big purchase or a new location. Put in your numbers and see the month it pays
          for itself, how much cash it needs, and what happens if sales come in 30% lower.
        </p>

        <div className="be-grid">
          <form className="ob-glass be-form" onSubmit={(e) => e.preventDefault()} aria-label="Your numbers">
            {FIELDS.map((f) => (
              <label key={f.id} className={`be-field${parsed.bad.has(f.id) ? " is-bad" : ""}`}>
                <span className="be-label">{f.label}</span>
                <span className="be-input">
                  <input
                    inputMode="decimal"
                    autoComplete="off"
                    value={values[f.id]}
                    aria-invalid={parsed.bad.has(f.id)}
                    onChange={(e) => setValues((s) => ({ ...s, [f.id]: e.target.value }))}
                  />
                  {f.suffix && <span className="be-suffix">{f.suffix}</span>}
                </span>
                <span className="be-hint">{f.hint}</span>
              </label>
            ))}
            <p className="be-small">Use any currency, the same one for every box. Nothing you type leaves this page.</p>
          </form>

          <section className="be-result" aria-live="polite" aria-label="Result">
            {result ? (
              <>
                <p className={`be-verdict is-${result.verdict}`}>{VERDICT[result.verdict]}</p>
                <p className="be-reason">{result.reason}</p>
                <dl className="be-stats">
                  <div>
                    <dt>Pays for itself</dt>
                    <dd data-no-i18n>{monthText(result.base.breakEvenMonth)}</dd>
                  </div>
                  <div>
                    <dt>If sales are 30% lower</dt>
                    <dd data-no-i18n>{monthText(result.slow.breakEvenMonth)}</dd>
                  </div>
                  <div>
                    <dt>Cash it needs before it pays back</dt>
                    <dd>{fmt(result.base.cashNeeded)}</dd>
                  </div>
                  <div>
                    <dt>Profit per month at full speed</dt>
                    <dd>{fmt(result.monthlyProfit)}</dd>
                  </div>
                </dl>
                {Number.isFinite(result.salesToCover) && (
                  <p className="be-stop">
                    <b>Stop rule to write down:</b>{" "}
                    <span data-no-i18n>
                      {t("If sales are below {amount} a month by month {month}, stop. That is the level that just covers the new monthly cost.", {
                        amount: fmt(result.salesToCover),
                        month: Math.round(parsed.v.rampMonths),
                      })}
                    </span>
                  </p>
                )}
              </>
            ) : (
              <p className="be-reason">Check the boxes marked in red. The share you keep must be between 1 and 100, and the months to full speed between 1 and 36.</p>
            )}
            <p className="be-small">
              A rough first check, not advice. It ignores tax, seasons and interest beyond the payments you enter.
            </p>
          </section>
        </div>

        <section className="sp-section">
          <h2>How to read the result</h2>
          <ul className="sp-list">
            <li><b>Pays for itself:</b> <span>the first month when everything you have put in has come back, and that month is not losing money.</span></li>
            <li><b>If sales are 30% lower:</b> <span>the same numbers with slower sales. If this never pays back, the plan depends on your sales guess being right.</span></li>
            <li><b>Cash it needs:</b> <span>the deepest the running total goes before it turns around. You need at least this much available.</span></li>
            <li><b>Stop rule:</b> <span>a number to watch, so you know early if the plan is not working.</span></li>
          </ul>
        </section>

        <section className="sp-section">
          <h2>Facing a specific decision?</h2>
          <ul className="sp-links">
            {GUIDES.filter((g) => g.calculator).map((g) => (
              <li key={g.slug}><Link to="/decisions/$slug" params={{ slug: g.slug }}>{g.q}</Link></li>
            ))}
          </ul>
        </section>

        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
