import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { findIndustry, INDUSTRIES } from "@/lib/industries";
import { findCapability } from "@/lib/capabilities";
import { findGuide } from "@/lib/decision-guides";
import { PUBLISHED_WORK } from "@/lib/our-work";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, WorkCard } from "@/components/consulting-ui";

export const Route = createFileRoute("/industries/$slug")({
  loader: ({ params }) => {
    const i = findIndustry(params.slug);
    if (!i) throw notFound();
    return i;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({ title: `${loaderData.name} · Industries · AYAM Strategies`, description: loaderData.overview, path: `/industries/${loaderData.slug}` })
      : {},
  component: IndustryPage,
});

function IndustryPage() {
  useI18nStart();
  const ind = Route.useLoaderData();
  const caps = ind.capabilities.map(findCapability).filter((c) => c !== undefined);
  const guides = ind.guides.map(findGuide).filter((g) => g !== undefined);
  const work = PUBLISHED_WORK.filter((w) => w.industries.includes(ind.slug));
  const others = INDUSTRIES.filter((o) => o.slug !== ind.slug);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Industries", to: "/industries" }, { label: ind.name }]} />
        <h1 className="sp-h1">{ind.name}</h1>
        <p className="ob-lead sp-lead">{ind.overview}</p>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h3>Common challenges</h3>
            <ul className="sp-list">{ind.challenges.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section className="ob-glass sp-box">
            <h3>Decisions owners face</h3>
            <ul className="sp-list">{ind.decisions.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        </div>

        <section className="sp-section">
          <h2>The numbers that matter</h2>
          <ol className="sp-list sp-num">{ind.metrics.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>

        <section className="sp-section">
          <h2>How I would approach it</h2>
          <p className="sp-small">An illustration of the method, not a past client.</p>
          <div className="ob-glass sp-example">
            <p className="sp-example-q">{ind.scenario.q}</p>
            <dl>
              <div className="sp-example-row"><dt>Check first</dt><dd>{ind.scenario.checkFirst}</dd></div>
              <div className="sp-example-row"><dt>Small test before spending big</dt><dd>{ind.scenario.test}</dd></div>
              <div className="sp-example-row"><dt>Written stop rule</dt><dd>{ind.scenario.stop}</dd></div>
            </dl>
          </div>
        </section>

        <section className="sp-section">
          <h2>Relevant capabilities and tools</h2>
          <ul className="sp-links">
            {caps.map((c) => <li key={c.slug}><Link to="/capabilities/$slug" params={{ slug: c.slug }}>{c.name}</Link></li>)}
            {ind.calculator && <li><Link to="/break-even">Free break-even calculator</Link></li>}
            {guides.map((g) => <li key={g.slug}><Link to="/decisions/$slug" params={{ slug: g.slug }}>{g.q}</Link></li>)}
          </ul>
        </section>

        {work.length > 0 && (
          <section className="sp-section">
            <h2>Published analyses in this sector</h2>
            <ul className="sp-cards">{work.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
          </section>
        )}

        <SubpageCta />

        <section className="sp-section">
          <h2>Other industries</h2>
          <ul className="sp-links">
            {others.map((o) => <li key={o.slug}><Link to="/industries/$slug" params={{ slug: o.slug }}>{o.name}</Link></li>)}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
