import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { formatDate, PUBLISHED_ARTICLES } from "@/lib/research";
import { LIBRARY, type LibraryKind } from "@/lib/library";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

export const Route = createFileRoute("/insights/")({
  component: Insights,
  head: () =>
    pageHead({
      title: "Research and insights · AYAM Strategies",
      description: "Original research, business briefs, decision playbooks and guides for owners weighing a major commitment. Every figure sourced or labeled illustrative.",
      path: "/insights",
    }),
});

const KINDS: LibraryKind[] = ["Original research", "Business brief", "Decision playbook", "Decision guide", "Case study"];
const PAGE = 9;

function Insights() {
  useI18nStart();
  const [kind, setKind] = useState<LibraryKind | "All">("All");
  const [count, setCount] = useState(PAGE);
  const flagship = PUBLISHED_ARTICLES.find((a) => a.flagship);
  const pool = LIBRARY.filter((i) => KINDS.includes(i.kind) && i.href !== (flagship ? `/insights/${flagship.slug}` : ""));
  const shown = kind === "All" ? pool : pool.filter((i) => i.kind === kind);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Insights" }]} />
        <h1 className="sp-h1">Research for owners weighing a major commitment.</h1>
        <p className="ob-lead sp-lead">
          Original research, briefs and playbooks. Every figure names its source or is labeled illustrative. For a specific
          topic, <Link to="/search">search the site</Link>.
        </p>

        {flagship && (
          <section className="sp-cta" aria-labelledby="flagship-h">
            <p className="ob-kicker">Original research · {formatDate(flagship.date)}</p>
            <p className="sp-cta-h" id="flagship-h">{flagship.title}</p>
            <p>{flagship.dek}</p>
            <div className="sp-cta-row">
              <Link className="ob-cta" to="/insights/$slug" params={{ slug: flagship.slug }}>Read the research</Link>
            </div>
          </section>
        )}

        <section className="sp-section" aria-labelledby="lib-h">
          <h2 id="lib-h">Library</h2>
          <div className="ob-case-tabs nav-filter" role="group" aria-label="Filter by type">
            {(["All", ...KINDS] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} className={kind === k ? "is-on" : ""} onClick={() => { setKind(k); setCount(PAGE); }}>
                {k}
              </button>
            ))}
          </div>
          <p className="sp-small" aria-live="polite">{shown.length} items</p>
          <ul className="sp-cards">
            {shown.slice(0, count).map((i) => (
              <li key={i.href}>
                <a className="ob-glass sp-card" href={i.href}>
                  <span className="ex-kind">{i.kind}{i.date ? ` · ${formatDate(i.date)}` : ""}</span>
                  <span className="sp-card-q">{i.title}</span>
                  <span className="sp-card-body">{i.summary}</span>
                  <span className="sp-card-more">Read →</span>
                </a>
              </li>
            ))}
          </ul>
          {count < shown.length && (
            <p><button type="button" className="ob-cta-ghost" onClick={() => setCount((c) => c + PAGE)}>Show more</button></p>
          )}
        </section>

        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
