import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { INDUSTRIES } from "@/lib/industries";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";
import { CaseStudies } from "@/components/obsidian/cases";

export const Route = createFileRoute("/industries/")({
  component: IndustriesIndex,
  head: () =>
    pageHead({
      title: "Industries · AYAM Strategies",
      description:
        "How AYAM approaches major decisions in healthcare, professional services, manufacturing, construction, retail, software, logistics and hospitality.",
      path: "/industries",
    }),
});

function IndustriesIndex() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Industries" }]} />
        <h1 className="sp-h1">The decisions owners face, sector by sector.</h1>
        <p className="ob-lead sp-lead">
          Every sector has its own hidden costs and early warning signs. Each page sets out the common decisions, the
          numbers that matter, and how I would test a decision before you commit. Where I have published an analysis in
          that sector, it is linked.
        </p>
        <ul className="sp-cards">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}>
              <Link className="ob-glass sp-card" to="/industries/$slug" params={{ slug: i.slug }}>
                <span className="sp-card-q">{i.name}</span>
                <span className="sp-card-body">{i.overview}</span>
                <span className="sp-card-more">See the decisions →</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <CaseStudies />
      <div className="ob-method sp-main">
        <SubpageCta />
      </div>
      <SiteFooter />
    </div>
  );
}
