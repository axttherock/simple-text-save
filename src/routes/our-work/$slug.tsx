import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { CASES_LABEL, pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { findWork, PUBLISHED_WORK, REMOVED_WORK_SLUGS } from "@/lib/our-work";
import { findCapability } from "@/lib/capabilities";
import { findIndustry } from "@/lib/industries";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, MetricRows, WorkCard } from "@/components/consulting-ui";
import { EnrollmentModel } from "@/components/enrollment-model";

export const Route = createFileRoute("/our-work/$slug")({
  loader: ({ params }) => {
    if (REMOVED_WORK_SLUGS.includes(params.slug)) throw redirect({ to: "/our-work", statusCode: 301 });
    const w = findWork(params.slug);
    if (!w) throw notFound();
    return w;
  },
  head: ({ loaderData }) =>
    loaderData ? pageHead({ title: loaderData.seo.title, description: loaderData.seo.description, path: `/our-work/${loaderData.slug}` }) : {},
  component: CasePage,
});

// Case study, consulting format: profile → challenge → approach → interventions → impact → CTA. No quotes.
function CasePage() {
  useI18nStart();
  const w = Route.useLoaderData();
  const others = [
    ...PUBLISHED_WORK.filter((o) => o.slug !== w.slug && o.industry === w.industry),
    ...PUBLISHED_WORK.filter((o) => o.slug !== w.slug && o.industry !== w.industry),
  ].slice(0, 3);
  const caps = w.capabilities.map(findCapability).filter((c) => c !== undefined);
  const inds = w.industries.map(findIndustry).filter((i) => i !== undefined);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Case studies", to: "/our-work" }, { label: w.industry }]} />
        <ul className="cs-tags" aria-label="Case tags">
          <li>{w.industry}</li>
          <li>{w.service}</li>
          <li>{w.outcomeType}</li>
        </ul>
        <h1 className="sp-h1">{w.title}</h1>
        <p className="ob-lead sp-lead">{w.headline}</p>
        <p className="ex-kind" data-no-i18n>{CASES_LABEL}</p>

        <div className="cs-hero-metric">
          <b data-no-i18n>{w.primary.value}</b>
          <span>{w.primary.label}</span>
          <em data-tag={w.primary.tag}>{w.primary.tag}</em>
        </div>

        <section className="sp-section" aria-labelledby="profile-h">
          <h2 id="profile-h">Client profile</h2>
          <p>{w.profile}</p>
        </section>

        <section className="sp-section" aria-labelledby="challenge-h">
          <h2 id="challenge-h">The challenge</h2>
          {w.challenge.map((p) => <p key={p}>{p}</p>)}
        </section>

        <section className="sp-section" aria-labelledby="approach-h">
          <h2 id="approach-h">Our approach</h2>
          <ol className="cs-steps">
            {w.approach.map((a, k) => (
              <li key={a.step}>
                <span className="cs-step-n" data-no-i18n>{String(k + 1).padStart(2, "0")}</span>
                <div>
                  <b>{a.step}</b>
                  <p>{a.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="sp-section cs-wide" aria-labelledby="interventions-h">
          <h2 id="interventions-h">Key interventions</h2>
          <div className="cs-int">
            {w.interventions.map((g) => (
              <section key={g.heading} className="ob-glass sp-box">
                <h3>{g.heading}</h3>
                <ul className="sp-list">{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </section>
            ))}
          </div>
        </section>

        {w.model === "enrollment" && <EnrollmentModel />}

        <section className="sp-section" aria-labelledby="impact-h">
          <h2 id="impact-h">Impact</h2>
          <p className="sp-small">
            Every figure is labeled: Verified (from a named source), Estimate (our calculation), Assumption (a stated
            input) or Illustrative.
          </p>
          <MetricRows rows={w.impact} />
          <p className="cs-realized">{w.realized}</p>
        </section>

        <section className="sp-section">
          <p className="sp-small">
            {w.note ?? "Names and identifying details removed."} Findings reflect the information available at the time.
            Business decision analysis only, not legal, tax, accounting or investment advice.
          </p>
          {(caps.length > 0 || inds.length > 0) && (
            <ul className="sp-links">
              {caps.map((c) => <li key={c.slug}><Link to="/capabilities/$slug" params={{ slug: c.slug }}>Capability: {c.name}</Link></li>)}
              {inds.map((i) => <li key={i.slug}><Link to="/industries/$slug" params={{ slug: i.slug }}>Industry: {i.name}</Link></li>)}
            </ul>
          )}
        </section>

        <aside className="sp-cta">
          <p className="sp-cta-h">Facing a similar decision?</p>
          <p>Tell me the decision and the numbers you have. I'll reply with how I would test it and a fixed fee, agreed up front.</p>
          <div className="sp-cta-row">
            <a className="ob-cta" href="/#book">Discuss a similar challenge</a>
            <Link className="ob-cta-ghost" to="/our-work">See all case studies</Link>
          </div>
        </aside>

        <section className="sp-section cs-wide" aria-labelledby="more-h">
          <h2 id="more-h">More case studies</h2>
          <ul className="sp-cards">{others.map((o) => <li key={o.slug}><WorkCard w={o} /></li>)}</ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
