import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { PUBLISHED_CAPABILITIES } from "@/lib/capabilities";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

export const Route = createFileRoute("/capabilities/")({
  component: CapabilitiesIndex,
  head: () =>
    pageHead({
      title: "Capabilities · AYAM Strategies",
      description: "Strategy, growth, financial analysis, operations, pricing, data analytics and decision assurance for owner-led businesses.",
      path: "/capabilities",
    }),
});

function CapabilitiesIndex() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Capabilities" }]} />
        <h1 className="sp-h1">What I analyse, and how.</h1>
        <p className="ob-lead sp-lead">
          Every capability serves one purpose: a clear, written GO, WAIT or STOP on a commitment you cannot easily reverse.
          Each page sets out the questions, the information needed, the method, the outputs and what is out of scope.
        </p>
        <ul className="sp-cards">
          {PUBLISHED_CAPABILITIES.map((c) => (
            <li key={c.slug}>
              <Link className="ob-glass sp-card" to="/capabilities/$slug" params={{ slug: c.slug }}>
                <span className="sp-card-q">{c.name}</span>
                <span className="sp-card-body">{c.summary}</span>
                <span className="sp-card-more">See the approach →</span>
              </Link>
            </li>
          ))}
        </ul>
        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
