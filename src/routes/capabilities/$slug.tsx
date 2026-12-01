import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { findCapability, PUBLISHED_CAPABILITIES } from "@/lib/capabilities";
import { findGuide } from "@/lib/decision-guides";
import { PUBLISHED_WORK } from "@/lib/our-work";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, WorkCard } from "@/components/consulting-ui";

export const Route = createFileRoute("/capabilities/$slug")({
  loader: ({ params }) => {
    const c = findCapability(params.slug);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({ title: `${loaderData.name} · Capabilities · AYAM Strategies`, description: loaderData.summary, path: `/capabilities/${loaderData.slug}` })
      : {},
  component: CapabilityPage,
});

function CapabilityPage() {
  useI18nStart();
  const c = Route.useLoaderData();
  const guides = c.guides.map(findGuide).filter((g) => g !== undefined);
  const work = PUBLISHED_WORK.filter((w) => w.kind !== "illustrative" && w.capabilities.includes(c.slug)).slice(0, 3);
  const others = PUBLISHED_CAPABILITIES.filter((o) => o.slug !== c.slug);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Capabilities", to: "/capabilities" }, { label: c.name }]} />
        <h1 className="sp-h1">{c.name}</h1>
        <p className="ob-lead sp-lead">{c.summary}</p>

        <section className="sp-section">
          <h2>The business problem</h2>
          <p>{c.problem}</p>
        </section>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h3>When you need it</h3>
            <ul className="sp-list">{c.when.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section className="ob-glass sp-box">
            <h3>Questions I investigate</h3>
            <ul className="sp-list">{c.questions.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        </div>

        <section className="sp-section">
          <h2>Information needed</h2>
          <ul className="sp-list">{c.inputs.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="sp-small">Full books are not needed for the first conversation. Bring the figures you already trust.</p>
        </section>

        <section className="sp-section">
          <h2>Method</h2>
          <ol className="sp-list sp-num">{c.method.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h3>What you receive</h3>
            <ul className="sp-list">{c.outputs.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section className="ob-glass sp-box">
            <h3>Not included</h3>
            <ul className="sp-list">{c.exclusions.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        </div>

        <section className="sp-section">
          <h2>Engagement options</h2>
          <p>
            Three fixed-fee plans: <b>Review</b> (one decision, checked on paper), <b>Review + Test</b> (adds a small test
            before the big spend) and <b>Assured Rollout</b> (adds a staged rollout with a threshold per stage). The fee is
            agreed up front and is the same whatever the answer. <a href="/#pricing">See fees for your country</a>.
          </p>
        </section>

        {(guides.length > 0 || c.calculator) && (
          <section className="sp-section">
            <h2>Tools and guides</h2>
            <ul className="sp-links">
              {c.calculator && <li><Link to="/break-even">Free break-even calculator</Link></li>}
              {guides.map((g) => <li key={g.slug}><Link to="/decisions/$slug" params={{ slug: g.slug }}>{g.q}</Link></li>)}
            </ul>
          </section>
        )}

        {work.length > 0 && (
          <section className="sp-section">
            <h2>Related analyses</h2>
            <ul className="sp-cards">{work.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
          </section>
        )}

        <SubpageCta />

        <section className="sp-section">
          <h2>Other capabilities</h2>
          <ul className="sp-links">
            {others.map((o) => <li key={o.slug}><Link to="/capabilities/$slug" params={{ slug: o.slug }}>{o.name}</Link></li>)}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
