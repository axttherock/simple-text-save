// Home page Decision Navigator: four questions, a deterministic starting point (src/lib/navigator.ts).
// Nothing is stored or sent unless the visitor ticks the consent box and chooses to carry the answers into the consultation form.
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { INDUSTRIES } from "@/lib/industries";
import { findCapability } from "@/lib/capabilities";
import { findGuide } from "@/lib/decision-guides";
import { getArticle } from "@/lib/research";
import { NAV_DECISIONS, NAV_SIZES, NAV_TIMINGS, NAVIGATOR_EVENT, NAVIGATOR_KEY, navigate, type DecisionId, type SizeId, type TimingId } from "@/lib/navigator";


export function DecisionNavigator({ onHandOff }: { onHandOff: () => void }) {
  const [industry, setIndustry] = useState("");
  const [decision, setDecision] = useState<DecisionId | "">("");
  const [size, setSize] = useState<SizeId | "">("");
  const [timing, setTiming] = useState<TimingId | "">("");
  const [consent, setConsent] = useState(false);

  const done = industry && decision && size && timing;
  const r = done ? navigate(decision, size, timing) : null;
  const cap = r ? findCapability(r.decision.capability) : undefined;
  const guide = r?.decision.guide ? findGuide(r.decision.guide) : undefined;
  const article = r ? getArticle(r.decision.research) : undefined;
  const ind = INDUSTRIES.find((i) => i.slug === industry);

  const handOff = () => {
    if (!r || !consent) return;
    const sizeLabel = NAV_SIZES.find((s) => s.id === size)?.label ?? "";
    try {
      sessionStorage.setItem(NAVIGATOR_KEY, JSON.stringify({ decision: `${r.decision.label}${ind ? ` (${ind.name})` : ""}: `, size: sizeLabel }));
    } catch { /* storage blocked: the form simply stays empty */ }
    window.dispatchEvent(new Event(NAVIGATOR_EVENT));
    onHandOff();
  };

  return (
    <section className="a-sec a-sec-alt" id="navigator" aria-labelledby="nav-h">
      <div className="a-wrap a-split">
        <div>
          <p className="a-eyebrow">Decision Navigator</p>
          <h2 id="nav-h">Explore your decision.</h2>
          <p className="a-body">Four questions give you a starting point: the numbers that decide it, the evidence you are missing, and the right tool.</p>
          <p className="a-small">A rule-based guide, not advice. Nothing you choose is stored or sent.</p>
        </div>
        <div>
          <form className="a-form" onSubmit={(e) => e.preventDefault()} aria-label="Decision Navigator">
            <label>
              Your industry
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                <option value="" disabled>Choose one</option>
                {INDUSTRIES.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
                <option value="other">Other</option>
              </select>
            </label>
            <label>
              The decision
              <select value={decision} onChange={(e) => setDecision(e.target.value as DecisionId)}>
                <option value="" disabled>Choose one</option>
                {NAV_DECISIONS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            <div className="a-form-row">
              <label>
                Size of the commitment (your currency)
                <select value={size} onChange={(e) => setSize(e.target.value as SizeId)}>
                  <option value="" disabled>Choose one</option>
                  {NAV_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
              <label>
                When must you decide?
                <select value={timing} onChange={(e) => setTiming(e.target.value as TimingId)}>
                  <option value="" disabled>Choose one</option>
                  {NAV_TIMINGS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </label>
            </div>
          </form>

          <div className="ob-glass nav-result" aria-live="polite">
            {!r ? (
              <p className="a-small">Answer all four questions to see your starting point.</p>
            ) : (
              <>
                <p className="a-eyebrow">Your starting point</p>
                <dl className="nav-dl">
                  <div>
                    <dt>The numbers that decide it</dt>
                    <dd><ul>{r.decision.variables.map((v) => <li key={v}>{v}</li>)}</ul></dd>
                  </div>
                  <div>
                    <dt>Evidence you are likely missing</dt>
                    <dd><ul>{r.decision.missing.map((v) => <li key={v}>{v}</li>)}</ul></dd>
                  </div>
                  <div>
                    <dt>Suggested next steps</dt>
                    <dd><ul>{r.steps.map((v) => <li key={v}>{v}</li>)}</ul></dd>
                  </div>
                  <div>
                    <dt>Where to look</dt>
                    <dd>
                      <ul className="nav-links">
                        <li><a href={r.decision.tool.href}>{r.decision.tool.label}</a></li>
                        {cap && <li><Link to="/capabilities/$slug" params={{ slug: cap.slug }}>{cap.name}</Link></li>}
                        {guide && <li><Link to="/decisions/$slug" params={{ slug: guide.slug }}>{guide.q}</Link></li>}
                        {article && <li><Link to="/insights/$slug" params={{ slug: article.slug }}>{article.title}</Link></li>}
                        {ind && <li><Link to="/industries/$slug" params={{ slug: ind.slug }}>{ind.name}</Link></li>}
                      </ul>
                    </dd>
                  </div>
                </dl>
                <label className="nav-consent">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>Use my answers to start the consultation request below.</span>
                </label>
                <button type="button" className="a-btn" disabled={!consent} onClick={handOff}>Request a private consultation</button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
