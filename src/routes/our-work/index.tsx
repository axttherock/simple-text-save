import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { PUBLISHED_WORK } from "@/lib/our-work";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, WorkCard } from "@/components/consulting-ui";

export const Route = createFileRoute("/our-work/")({
  component: OurWork,
  head: () =>
    pageHead({
      title: "Our work: decision analyses, names removed · AYAM Strategies",
      description:
        "Independent GO / WAIT / STOP analyses across the US, UK, Japan, Brazil and India. Every number labeled; client names and identifying details removed.",
      path: "/our-work",
    }),
});

function OurWork() {
  useI18nStart();
  const clients = PUBLISHED_WORK.filter((w) => w.kind === "client");
  const independent = PUBLISHED_WORK.filter((w) => w.kind === "independent");
  const illustrative = PUBLISHED_WORK.filter((w) => w.kind === "illustrative");

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Our work" }]} />
        <h1 className="sp-h1">The question, the evidence and the call.</h1>
        <p className="ob-lead sp-lead">
          Each analysis leads with the answer, then shows the numbers it rests on, each labeled Verified, Estimate,
          Assumption or Unknown, and what would change the call.
        </p>

        {clients.length > 0 && (
          <section className="sp-section" aria-labelledby="clients-h">
            <h2 id="clients-h">Client engagements</h2>
            <p className="sp-small">
              Names removed, and figures that belong to the client are withheld. Shown to illustrate the method; no outcome
              is claimed.
            </p>
            <ul className="sp-cards">{clients.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
          </section>
        )}

        <section className="sp-section" aria-labelledby="independent-h">
          <h2 id="independent-h">Independent analyses</h2>
          <p className="sp-small">
            Built mainly from public information. Some began as complimentary briefs for a business; names and identifying
            details are removed. These are not paid client engagements, no business endorses AYAM by appearing here, and no
            outcomes are claimed.
          </p>
          <ul className="sp-cards">{independent.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
        </section>

        <section className="sp-section" aria-labelledby="illustrative-h">
          <h2 id="illustrative-h">Illustrative examples</h2>
          <p className="sp-small">Fictional businesses and figures, to show the format. Not clients.</p>
          <ul className="sp-cards">{illustrative.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
        </section>

        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
