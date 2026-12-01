import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { searchLibrary } from "@/lib/library";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

// Site search runs entirely in the browser over the content files (no external service, nothing sent anywhere).
export const Route = createFileRoute("/search")({
  component: Search,
  head: () => pageHead({ title: "Search · AYAM Strategies", description: "Search AYAM research, guides, analyses, capabilities, industries and tools.", path: "/search", noindex: true }),
});

function Search() {
  useI18nStart();
  const [q, setQ] = useState("");
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQ(initial);
  }, []);
  const results = useMemo(() => searchLibrary(q), [q]);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Search" }]} />
        <h1 className="sp-h1">Search the site.</h1>
        <form role="search" className="be-input" onSubmit={(e) => e.preventDefault()} style={{ maxWidth: 640, marginTop: 20 }}>
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" type="search" value={q} placeholder="e.g. lease, hiring, pricing, cash" autoComplete="off" onChange={(e) => setQ(e.target.value)} />
        </form>
        <p className="sp-small" aria-live="polite">
          {q.trim().length < 2 ? "Type at least two letters." : `${results.length} result${results.length === 1 ? "" : "s"}`}
        </p>
        <ul className="sp-cards">
          {results.map((r) => (
            <li key={r.href}>
              <a className="ob-glass sp-card" href={r.href}>
                <span className="ex-kind">{r.kind}</span>
                <span className="sp-card-q">{r.title}</span>
                <span className="sp-card-body">{r.summary}</span>
              </a>
            </li>
          ))}
        </ul>
        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
