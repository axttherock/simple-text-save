import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { findWork, KIND_LABEL, PUBLISHED_WORK } from "@/lib/our-work";
import { findCapability } from "@/lib/capabilities";
import { findIndustry } from "@/lib/industries";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, EvidenceRows, VerdictBadge, WorkCard } from "@/components/consulting-ui";
import { EnrollmentModel } from "@/components/enrollment-model";

export const Route = createFileRoute("/our-work/$slug")({
  loader: ({ params }) => {
    const w = findWork(params.slug);
    if (!w) throw notFound();
    return w;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({ title: `${loaderData.title} · AYAM Strategies`, description: loaderData.question, path: `/our-work/${loaderData.slug}` })
      : {},
  component: WorkPage,
});

// Conclusion first, then the reasoning: answer → context → evidence → framework → cases → gates → test → next steps.
function WorkPage() {
  useI18nStart();
  const w = Route.useLoaderData();
  const others = PUBLISHED_WORK.filter((o) => o.slug !== w.slug && o.kind !== "illustrative").slice(0, 3);
  const caps = w.capabilities.map(findCapability).filter((c) => c !== undefined);
  const inds = w.industries.map(findIndustry).filter((i) => i !== undefined);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Our work", to: "/our-work" }, { label: w.sector }]} />
        <h1 className="sp-h1">{w.title}</h1>
        <p className="ob-lead sp-lead">{w.question}</p>
        <p className="ex-kind">
          {KIND_LABEL[w.kind]} · {w.sector} · {w.region}
        </p>

        <section className="sp-cta" aria-labelledby="answer-h" style={{ marginTop: 28 }}>
          <p className="sp-cta-h" id="answer-h">
            {w.verdict === "BRIEF" ? "Status" : "The answer"}
            {w.confidence && <span className="sp-small"> · Confidence: {w.confidence}</span>}
          </p>
          <VerdictBadge verdict={w.verdict} />
          <p className="be-reason">{w.answer}</p>
        </section>

        <section className="sp-section">
          <h2>Context</h2>
          <p>{w.context}</p>
          {w.insight && (
            <>
              <h3>What decides it</h3>
              <p>{w.insight}</p>
            </>
          )}
        </section>

        {w.options && (
          <section className="sp-section">
            <h2>Options considered</h2>
            <ul className="sp-list">
              {w.options.map((o) => <li key={o.name}><b>{o.name}.</b> <span>{o.detail}</span></li>)}
            </ul>
          </section>
        )}

        <section className="sp-section">
          <h2>The numbers it rests on</h2>
          <EvidenceRows rows={w.evidence} />
        </section>

        {w.framework && (
          <section className="sp-section">
            <h2>How it was analysed</h2>
            <p>{w.framework}</p>
          </section>
        )}

        {w.cases && (
          <section className="sp-section">
            <h2>Base and downside cases</h2>
            <ul className="sp-list">
              {w.cases.map((c) => <li key={c.name}><b>{c.name}:</b> <span>{c.detail}</span></li>)}
            </ul>
          </section>
        )}

        {w.model === "enrollment" && <EnrollmentModel />}

        {w.gates && (
          <div className="sp-pair">
            {w.gates.go && <Gate title="GO only when all hold" items={w.gates.go} />}
            {w.gates.wait && <Gate title="WAIT when" items={w.gates.wait} />}
            {w.gates.stop && <Gate title="STOP when" items={w.gates.stop} />}
            {w.gates.redirect && <Gate title="Redirect when" items={w.gates.redirect} />}
          </div>
        )}

        {(w.reversal || w.experiment || w.stopCondition) && (
          <div className="sp-pair">
            {w.experiment && (
              <section className="ob-glass sp-box"><h2>Smallest safe test</h2><p>{w.experiment}</p></section>
            )}
            {w.reversal && (
              <section className="ob-glass sp-box"><h2>What would change the call</h2><p>{w.reversal}</p></section>
            )}
            {w.stopCondition && (
              <section className="ob-glass sp-box"><h2>Stop condition</h2><p>{w.stopCondition}</p></section>
            )}
          </div>
        )}

        {w.plan && (
          <section className="sp-section">
            <h2>Test plan</h2>
            <ol className="sp-list sp-num">
              {w.plan.map((p) => <li key={p.when}><b>{p.when}:</b> <span>{p.what}</span></li>)}
            </ol>
          </section>
        )}

        {w.nextSteps && (
          <section className="sp-section">
            <h2>Recommended next steps</h2>
            <ol className="sp-list sp-num">{w.nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
          </section>
        )}

        <section className="sp-section">
          <p className="sp-small">
            <b>Basis:</b> {w.basis} Names and identifying details removed. Findings reflect the information available at the
            time; no results are claimed. Business decision analysis only, not legal, tax, accounting or investment advice.
          </p>
          {(caps.length > 0 || inds.length > 0) && (
            <ul className="sp-links">
              {caps.map((c) => <li key={c.slug}><Link to="/capabilities/$slug" params={{ slug: c.slug }}>Capability: {c.name}</Link></li>)}
              {inds.map((i) => <li key={i.slug}><Link to="/industries/$slug" params={{ slug: i.slug }}>Industry: {i.name}</Link></li>)}
            </ul>
          )}
        </section>

        <SubpageCta />

        <section className="sp-section" aria-labelledby="more-h">
          <h2 id="more-h">More analyses</h2>
          <ul className="sp-cards">{others.map((o) => <li key={o.slug}><WorkCard w={o} /></li>)}</ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Gate({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="ob-glass sp-box">
      <h3>{title}</h3>
      <ul className="sp-list">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </section>
  );
}
