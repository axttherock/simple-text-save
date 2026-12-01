// Shared layout for Decision Lab calculators, in the break-even calculator's style.
// Each calculator supplies its fields and a compute function; the arithmetic lives in src/lib/calculators.ts.
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

export type CalcField = { id: string; label: string; suffix?: string; hint: string; min: number; max: number; initial: number };

export type CalcResult = {
  headline: string;
  stats: [string, string][];
  table?: { caption: string; head: string[]; rows: string[][] };
  note?: ReactNode;
};


export function CalcPage({
  title,
  lead,
  crumb,
  fields,
  compute,
  formulas,
  assumptions,
  limitations,
  related,
}: {
  title: string;
  lead: string;
  crumb: string;
  fields: CalcField[];
  compute: (v: Record<string, number>) => CalcResult;
  formulas: string[];
  assumptions: string[];
  limitations: string[];
  related?: ReactNode;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.id, String(f.initial)])));

  const parsed = useMemo(() => {
    const bad = new Set<string>();
    const v: Record<string, number> = {};
    for (const f of fields) {
      const raw = values[f.id].trim().replace(/,/g, "");
      const n = Number(raw);
      if (raw === "" || !Number.isFinite(n) || n < f.min || n > f.max) bad.add(f.id);
      v[f.id] = n;
    }
    return { v, bad };
  }, [values, fields]);

  const result = useMemo(() => (parsed.bad.size ? null : compute(parsed.v)), [parsed, compute]);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Decision Lab", to: "/decision-lab" }, { label: crumb }]} />
        <h1 className="sp-h1">{title}</h1>
        <p className="ob-lead sp-lead">{lead}</p>

        <div className="be-grid">
          <form className="ob-glass be-form" onSubmit={(e) => e.preventDefault()} aria-label="Your numbers">
            {fields.map((f) => (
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
            <p className="be-small">Use one currency for every box. Nothing you type leaves this page.</p>
          </form>

          <section className="be-result" aria-live="polite" aria-label="Result">
            {result ? (
              <>
                <p className="be-reason">{result.headline}</p>
                <dl className="be-stats">
                  {result.stats.map(([k, val]) => (
                    <div key={k}><dt>{k}</dt><dd data-no-i18n>{val}</dd></div>
                  ))}
                </dl>
                {result.note && <p className="be-stop">{result.note}</p>}
              </>
            ) : (
              <p className="be-reason">Check the boxes marked in red: each must be a number within the range shown in its hint.</p>
            )}
            <p className="be-small">A first check, not advice. It gives no GO, WAIT or STOP on its own: that needs the evidence behind each number.</p>
            <button type="button" className="ob-cta-ghost calc-print" onClick={() => window.print()}>Print or save as PDF</button>
          </section>
        </div>

        {result?.table && (
          <section className="sp-section">
            <h2>{result.table.caption}</h2>
            <div className="ex-scroll">
              <table className="a-table">
                <thead><tr>{result.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>
                  {result.table.rows.map((r) => (
                    <tr key={r.join("|")}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} data-no-i18n>{c}</td>))}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h3>How it is calculated</h3>
            <ul className="sp-list">{formulas.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section className="ob-glass sp-box">
            <h3>Built-in assumptions</h3>
            <ul className="sp-list">{assumptions.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        </div>

        <section className="sp-section">
          <h2>What this does not tell you</h2>
          <ul className="sp-list">{limitations.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section className="sp-section">
          <h2>Related</h2>
          <ul className="sp-links">
            {related}
            <li><Link to="/decision-lab">All Decision Lab tools</Link></li>
          </ul>
        </section>

        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
