import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CASES_LABEL, pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { INDUSTRY_FILTERS, OUTCOME_FILTERS, PUBLISHED_WORK, SERVICE_FILTERS, type CaseStudy } from "@/lib/our-work";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs, WorkCard } from "@/components/consulting-ui";
import { Select } from "@/components/select";

export const Route = createFileRoute("/our-work/")({
  component: OurWork,
  head: () =>
    pageHead({
      title: "Case studies: growth, pricing and operating decisions · AYAM Strategies",
      description:
        "Anonymized case studies across consumer goods, professional services, technology, construction and hospitality. Client profile, challenge, approach and labeled impact for each.",
      path: "/our-work",
    }),
});

const ALL = "";
const withAll = (label: string, list: readonly string[]) => [{ value: ALL, label }, ...list.map((v) => ({ value: v, label: v }))];
// Only offer filter values that at least one published case uses.
const used = (list: readonly string[], pick: (w: CaseStudy) => string) => list.filter((v) => PUBLISHED_WORK.some((w) => pick(w) === v));
const INDUSTRY_OPTS = withAll("All industries", used(INDUSTRY_FILTERS, (w) => w.industry));
const SERVICE_OPTS = withAll("All services", used(SERVICE_FILTERS, (w) => w.service));
const OUTCOME_OPTS = withAll("All outcomes", used(OUTCOME_FILTERS, (w) => w.outcomeType));

function OurWork() {
  useI18nStart();
  const [industry, setIndustry] = useState(ALL);
  const [service, setService] = useState(ALL);
  const [outcome, setOutcome] = useState(ALL);
  const shown = PUBLISHED_WORK.filter(
    (w) => (!industry || w.industry === industry) && (!service || w.service === service) && (!outcome || w.outcomeType === outcome),
  );
  const filtered = Boolean(industry || service || outcome);
  const clear = () => { setIndustry(ALL); setService(ALL); setOutcome(ALL); };

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Case studies" }]} />
        <h1 className="sp-h1">Case studies</h1>
        <p className="ob-lead sp-lead">
          How founders and leadership teams made growth, pricing and operating decisions on evidence. Each case shows the
          client profile, the challenge, our approach and the impact, with every figure labeled.
        </p>
        <p className="sp-small">
          <span data-no-i18n>{CASES_LABEL}</span>{" "}
          <span>Client figures are withheld where they belong to the client. Realized results are not yet reported.</span>
        </p>

        <div className="cs-filters" role="group" aria-label="Filter case studies">
          <div className="ui-field">
            <span className="ui-label" id="f-ind">Industry</span>
            <Select labelId="f-ind" value={industry} onChange={setIndustry} options={INDUSTRY_OPTS} />
          </div>
          <div className="ui-field">
            <span className="ui-label" id="f-svc">Service</span>
            <Select labelId="f-svc" value={service} onChange={setService} options={SERVICE_OPTS} />
          </div>
          <div className="ui-field">
            <span className="ui-label" id="f-out">Outcome type</span>
            <Select labelId="f-out" value={outcome} onChange={setOutcome} options={OUTCOME_OPTS} />
          </div>
          <button type="button" className="cs-clear" onClick={clear} disabled={!filtered}>Clear filters</button>
        </div>

        <p className="cs-count" aria-live="polite">
          <span data-no-i18n>{shown.length}</span> <span>{shown.length === 1 ? "case study" : "case studies"}</span>
        </p>

        {shown.length > 0 ? (
          <ul className="sp-cards cs-grid">{shown.map((w) => <li key={w.slug}><WorkCard w={w} /></li>)}</ul>
        ) : (
          <p className="cs-empty">
            No case study matches all three filters.{" "}
            <button type="button" className="cs-clear-link" onClick={clear}>Clear filters</button>
          </p>
        )}

        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
