// Interactive exhibit for the insurance-agency case on /our-work. Uses the break-even calculator's layout and styles.
// All arithmetic lives in src/lib/enrollment-model.ts (pure, tested functions).
import { useMemo, useState } from "react";
import { capacity, ranges, runModel, sensitivity, standIn, type ModelInputs } from "@/lib/enrollment-model";

type Key = keyof ModelInputs;

// Percent fields are typed as whole numbers (10 = 10 in 100) and converted.
const FIELDS: { id: Key; label: string; suffix: string; pct?: boolean; min: number; max: number; hint: string }[] = [
  { id: "saveRate", label: "Called members who stay because of the call", suffix: "in 100", pct: true, min: 0, max: 100, hint: "The number that decides the call. Assumption: 10." },
  { id: "minutesPerCall", label: "Minutes per call, with notes", suffix: "min", min: 1, max: 240, hint: "Assumption: 25." },
  { id: "costPerLead", label: "Cost per lead", suffix: "$", min: 0, max: 1000, hint: "Assumption: 15." },
  { id: "leadConversion", label: "Leads that become paying members", suffix: "in 100", pct: true, min: 0, max: 100, hint: "After 90 days. Assumption: 12." },
  { id: "hoursToSign", label: "Team hours to sign one new member", suffix: "h", min: 0.25, max: 40, hint: "First contact to first payment. Assumption: 3." },
];

const toText = (k: Key, v: number) => String(FIELDS.find((f) => f.id === k)?.pct ? Math.round(v * 1000) / 10 : v);
const usd = (v: number) => (Number.isFinite(v) ? `${v < 0 ? "−" : ""}$${Math.abs(v).toFixed(2)}` : "Unavailable");

export function EnrollmentModel() {
  const initial = Object.fromEntries(FIELDS.map((f) => [f.id, toText(f.id, standIn[f.id])])) as Record<Key, string>;
  const [values, setValues] = useState(initial);

  const parsed = useMemo(() => {
    const bad = new Set<Key>();
    const v = {} as ModelInputs;
    for (const f of FIELDS) {
      const n = Number(values[f.id].replace(",", "."));
      if (values[f.id].trim() === "" || !Number.isFinite(n) || n < f.min || n > f.max) bad.add(f.id);
      v[f.id] = f.pct ? n / 100 : n;
    }
    return { v, bad };
  }, [values]);

  const m = useMemo(() => (parsed.bad.size ? null : runModel(parsed.v)), [parsed]);
  const sens = useMemo(() => (parsed.bad.size ? [] : sensitivity(parsed.v)), [parsed]);
  const cap = capacity();
  const changed = FIELDS.some((f) => values[f.id] !== initial[f.id]);

  return (
    <section className="sp-section ex-model" id="model" aria-labelledby="model-h">
      <p className="ob-kicker">Exhibit · Interactive decision model</p>
      <h2 id="model-h">One team hour: calling existing members, or winning new ones?</h2>
      <p className="sp-small">
        The working model behind the analysis, per 100 members and per 100 leads, on one basis: commission after reversals,
        every team hour costed. Every starting value is an assumption, not client data. Nothing you type leaves this page.
      </p>

      <div className="be-grid">
        <form className="ob-glass be-form" onSubmit={(e) => e.preventDefault()} aria-label="Model inputs">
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
                <span className="be-suffix">{f.suffix}</span>
              </span>
              <span className="be-hint">{f.hint}</span>
            </label>
          ))}
          {changed && (
            <button type="button" className="ob-cta-ghost" onClick={() => setValues(initial)}>
              Reset to the report's assumptions
            </button>
          )}
        </form>

        <div className="be-result" aria-live="polite" aria-label="Result">
          {m && m.call ? (
            <>
              <p className={`be-verdict ${m.call === "RETAIN FIRST" ? "is-go" : "is-wait"}`}>{m.call === "RETAIN FIRST" ? "Call members first" : "Win new customers first"}</p>
              <p className="be-reason">
                {Number.isFinite(m.flipSaveRate)
                  ? `${m.call === "RETAIN FIRST" ? "Flips if fewer than" : "Calls win only if more than"} ${(m.flipSaveRate * 100).toFixed(1)} in 100 called members stay because of the call.`
                  : "At these inputs, calling cannot match new customers at any save rate."}
              </p>
              <dl className="be-stats">
                <div><dt>Net kept per team hour: calls</dt><dd data-no-i18n>{usd(m.renew.perHour)}</dd></div>
                <div><dt>Net kept per team hour: new customers</dt><dd data-no-i18n>{usd(m.acquire.perHour)}</dd></div>
                <div><dt>Most to pay per paid new member</dt><dd data-no-i18n>{usd(m.acquire.paybackLine)}</dd></div>
                <div><dt>Deadline work vs hours available</dt><dd data-no-i18n>{Math.round(cap.mustDo)} h / {Math.round(cap.available)} h</dd></div>
              </dl>
              <p className="be-stop"><b>Stop rule:</b> fewer than 3 saves in the first 40 calls means change course.</p>
            </>
          ) : (
            <p className="be-reason">Check the boxes marked in red. Rates must be between 0 and 100; minutes and hours must be above zero.</p>
          )}
          <p className="be-small">An illustration of the method, not advice. It ignores consent rules, service quality and seasonality.</p>
        </div>
      </div>

      {sens.length > 0 && (
        <div className="sp-section">
          <h3>What moves the answer most</h3>
          <p className="sp-small">
            Each row moves one input from low to high and holds the others at the values above. The gap is net money per team
            hour, calls minus new customers: positive favours calling members.
          </p>
          <div className="ex-scroll">
          <table className="a-table" aria-label="Sensitivity of the call to each input, ranked by swing">
            <thead>
              <tr><th scope="col">Input</th><th scope="col">Range tested</th><th scope="col">Gap at low</th><th scope="col">Gap at high</th><th scope="col">Can flip the call?</th></tr>
            </thead>
            <tbody>
              {sens.map((s) => (
                <tr key={s.key}>
                  <th scope="row">{ranges[s.key].label}</th>
                  <td data-no-i18n>{s.lowValue} – {s.highValue}</td>
                  <td data-no-i18n>{usd(s.low)}</td>
                  <td data-no-i18n>{usd(s.high)}</td>
                  <td>{s.flips ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </section>
  );
}
