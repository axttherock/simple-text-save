import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { GUIDES } from "@/lib/decision-guides";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";

export const Route = createFileRoute("/decisions/")({
  component: DecisionsIndex,
  head: () =>
    pageHead({
      title: "Guides for big business decisions · AYAM Strategies",
      description:
        "Plain-English guides for owners: signing a lease, opening a second location, hiring, taking a loan, raising prices and switching suppliers.",
      path: "/decisions",
    }),
});

function DecisionsIndex() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <p className="ob-kicker">Guides</p>
        <h1 className="sp-h1">Guides for the big decisions owners face.</h1>
        <p className="ob-lead sp-lead">
          Each guide lists the numbers that decide it, the common mistakes, a small test before you commit, and a stop rule
          to write down.
        </p>
        <ul className="sp-cards">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link className="ob-glass sp-card" to="/decisions/$slug" params={{ slug: g.slug }}>
                <span className="sp-card-q">{g.q}</span>
                <span className="sp-card-body">{g.intro}</span>
                <span className="sp-card-more">Read the guide →</span>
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
