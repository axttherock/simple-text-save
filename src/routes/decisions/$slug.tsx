import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { findGuide, GUIDES } from "@/lib/decision-guides";
import { EXAMPLES, TAG_NAME } from "@/lib/examples";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";

export const Route = createFileRoute("/decisions/$slug")({
  loader: ({ params }) => {
    const guide = findGuide(params.slug);
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({ title: `${loaderData.title} · AYAM Strategies`, description: loaderData.description, path: `/decisions/${loaderData.slug}` })
      : {},
  component: GuidePage,
});

function GuidePage() {
  useI18nStart();
  const g = Route.useLoaderData();
  const ex = g.example !== undefined ? EXAMPLES[g.example] : undefined;
  const others = GUIDES.filter((o) => o.slug !== g.slug);

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <p className="ob-kicker">
          <Link to="/decisions">Guides</Link> · Decision guide
        </p>
        <h1 className="sp-h1">{g.q}</h1>
        <p className="ob-lead sp-lead">{g.intro}</p>

        <section className="sp-section">
          <h2>The numbers that decide it</h2>
          <ol className="sp-list sp-num">
            {g.numbers.map((n) => <li key={n}>{n}</li>)}
          </ol>
        </section>

        <section className="sp-section">
          <h2>Common mistakes</h2>
          <ul className="sp-list">
            {g.mistakes.map((m) => <li key={m}>{m}</li>)}
          </ul>
        </section>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h2>A small test before you commit</h2>
            <p>{g.test}</p>
          </section>
          <section className="ob-glass sp-box">
            <h2>A stop rule to write down</h2>
            <p>{g.stop}</p>
          </section>
        </div>

        {g.calculator && (
          <p className="sp-calc">
            <b>Check your own numbers.</b>{" "}
            <span>The free break-even calculator shows the month this pays for itself, the cash it needs, and what happens if sales come in 30% lower.</span>{" "}
            <Link to="/break-even">Try the calculator →</Link>
          </p>
        )}

        {ex && (
          <section className="sp-section">
            <h2>An example</h2>
            <p className="sp-small">Illustrative figures, not a client.</p>
            <div className="ob-glass sp-example">
              <p className="sp-example-q">{ex.q}</p>
              <dl>
                {ex.rows.map((r) => (
                  <div key={r.label} className="sp-example-row">
                    <dt>{r.label}</dt>
                    <dd>
                      <span>{r.value}</span> <em data-tag={TAG_NAME[r.tag]}>{TAG_NAME[r.tag]}</em>
                      <small>{r.note}</small>
                    </dd>
                  </div>
                ))}
              </dl>
              <p><b>Stop rule:</b> {ex.stopNote}</p>
              <p className="sp-example-a">{ex.answer}</p>
            </div>
          </section>
        )}

        {g.note && <p className="sp-small">{g.note}</p>}

        <SubpageCta />

        <nav className="sp-section" aria-label="More guides">
          <h2>More guides</h2>
          <ul className="sp-links">
            {others.map((o) => (
              <li key={o.slug}><Link to="/decisions/$slug" params={{ slug: o.slug }}>{o.q}</Link></li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
