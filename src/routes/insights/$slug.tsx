import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead, SITE } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { formatDate, getArticle, PUBLISHED_ARTICLES } from "@/lib/research";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";
import { ExhibitChart } from "@/components/exhibit-chart";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const a = getArticle(params.slug);
    if (!a) throw notFound();
    return a;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({ title: `${loaderData.title} · AYAM Strategies`, description: loaderData.dek, path: `/insights/${loaderData.slug}` })
      : {},
  component: ArticlePage,
});

function ArticlePage() {
  useI18nStart();
  const a = Route.useLoaderData();
  const related = PUBLISHED_ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3);
  const url = `${SITE}/insights/${a.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.dek,
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    author: { "@type": "Person", name: a.author },
    publisher: { "@type": "Organization", name: "AYAM Strategies" },
    mainEntityOfPage: url,
  };

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Insights", to: "/insights" }, { label: a.type }]} />
        <h1 className="sp-h1">{a.title}</h1>
        <p className="ob-lead sp-lead">{a.dek}</p>
        <p className="ex-kind">
          {a.author} · <time dateTime={a.date}>{formatDate(a.date)}</time>
          {a.updated && <> · Updated <time dateTime={a.updated}>{formatDate(a.updated)}</time></>} · {a.readTime} · {a.geography}
        </p>

        <section className="sp-cta" aria-labelledby="exec-h" style={{ marginTop: 28 }}>
          <p className="sp-cta-h" id="exec-h">Executive summary</p>
          <p>{a.executiveSummary}</p>
        </section>

        <section className="sp-section">
          <h2>Key findings</h2>
          <ol className="sp-list sp-num">{a.keyFindings.map((f) => <li key={f}>{f}</li>)}</ol>
        </section>

        <section className="sp-section">
          <h2>Framework: {a.framework.title}</h2>
          <p>{a.framework.intro}</p>
          <ul className="sp-list">
            {a.framework.steps.map((s) => <li key={s.name}><b>{s.name}.</b> <span>{s.text}</span></li>)}
          </ul>
        </section>

        <section className="sp-section">
          <ExhibitChart exhibit={a.exhibit} number={1} />
        </section>

        <section className="sp-section">
          <h2>Analysis</h2>
          {a.analysis.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
        </section>

        <section className="sp-section">
          <h2>Implications for owners</h2>
          <ul className="sp-list">{a.implications.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>

        <section className="sp-section">
          <h2>Data and method</h2>
          <p className="sp-small">{a.methodology}</p>
          {a.sources && (
            <ol className="sp-list sp-num sp-small">
              {a.sources.map((s) => (
                <li key={s.label}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a> : s.label}</li>
              ))}
            </ol>
          )}
          <p className="sp-links">
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Share on LinkedIn</a>
            {" · "}
            <a href={`mailto:?subject=${encodeURIComponent(a.title)}&body=${encodeURIComponent(url)}`}>Share by email</a>
          </p>
        </section>

        <SubpageCta />

        <section className="sp-section">
          <h2>Related research</h2>
          <ul className="sp-links">
            {related.map((r) => <li key={r.slug}><Link to="/insights/$slug" params={{ slug: r.slug }}>{r.title}</Link></li>)}
            <li><Link to="/decision-lab">Decision Lab tools</Link></li>
          </ul>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </main>
      <SiteFooter />
    </div>
  );
}
