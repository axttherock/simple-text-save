// Small shared pieces for the Our Work, capability, industry and methodology pages.
// They reuse existing classes only (ob-*, sp-*, be-*), so these pages look like the decision guides and calculator.
import { Link } from "@tanstack/react-router";
import { SITE } from "@/lib/site";
import type { Verdict, WorkItem } from "@/lib/our-work";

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

const VERDICT_CLASS: Record<Verdict, string> = { GO: "is-go", WAIT: "is-wait", STOP: "", BRIEF: "is-brief" };

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <p className={`be-verdict ${VERDICT_CLASS[verdict]}`} data-no-i18n>{verdict}</p>;
}

/** Card for lists of analyses, in the decision-guide card style. */
export function WorkCard({ w }: { w: WorkItem }) {
  return (
    <Link className="ob-glass sp-card" to="/our-work/$slug" params={{ slug: w.slug }}>
      <VerdictBadge verdict={w.verdict} />
      <span className="sp-card-q">{w.title}</span>
      <span className="sp-card-body">{w.answer}</span>
      <span className="ex-kind">{w.sector} · {w.region}</span>
      <span className="sp-card-more">Read the analysis →</span>
    </Link>
  );
}

export function EvidenceRows({ rows }: { rows: WorkItem["evidence"] }) {
  return (
    <div className="ob-glass sp-example">
      <dl>
        {rows.map((r) => (
          <div key={r.label} className="sp-example-row">
            <dt>{r.label}</dt>
            <dd>
              {r.value && <span data-no-i18n>{r.value} </span>}
              <em data-tag={r.tag}>{r.tag}</em>
              <small>{r.note}</small>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

