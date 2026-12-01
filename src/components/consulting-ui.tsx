// Small shared pieces for the Our Work, capability, industry and methodology pages.
// They reuse existing classes only (ob-*, sp-*, be-*), so these pages look like the decision guides and calculator.
import { Link } from "@tanstack/react-router";
import { SITE } from "@/lib/site";
import type { CaseStudy } from "@/lib/our-work";

export type Crumb = { label: string; to?: string };

/** Visible breadcrumb line plus BreadcrumbList structured data. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.to ? { item: `${SITE}${c.to}` } : {}),
    })),
  };
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p className="ob-kicker">
          {items.map((c, i) => (
            <span key={c.label}>
              {i > 0 && " · "}
              {c.to ? <a href={c.to}>{c.label}</a> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </p>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}

/** Card for case-study lists: industry, title, outcome headline, primary metric, link. */
export function WorkCard({ w }: { w: CaseStudy }) {
  return (
    <Link className="ob-glass sp-card cs-card" to="/our-work/$slug" params={{ slug: w.slug }}>
      <span className="cs-card-ind">{w.industry}</span>
      <span className="sp-card-q">{w.title}</span>
      <span className="sp-card-body">{w.headline}</span>
      <span className="cs-card-metric">
        <b data-no-i18n>{w.primary.value}</b>
        <span>{w.primary.label}</span>
        <em data-tag={w.primary.tag}>{w.primary.tag}</em>
      </span>
      <span className="sp-card-more">Read case study →</span>
    </Link>
  );
}

/** Labeled impact metrics in the evidence-row style. */
export function MetricRows({ rows }: { rows: CaseStudy["impact"] }) {
  return (
    <div className="ob-glass sp-example cs-metrics">
      <dl>
        {rows.map((r) => (
          <div key={r.label} className="sp-example-row">
            <dt data-no-i18n>{r.value}</dt>
            <dd>
              <span className="cs-metric-label">{r.label}</span>
              <em data-tag={r.tag}>{r.tag}</em>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
