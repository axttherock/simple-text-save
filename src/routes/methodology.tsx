import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";
import { SampleReport } from "@/components/assurance/sample-report";

export const Route = createFileRoute("/methodology")({
  component: Methodology,
  head: () =>
    pageHead({
      title: "Methodology: how a GO / WAIT / STOP decision is made · AYAM Strategies",
      description:
        "Evidence labels, base and downside cases, reversal thresholds, small tests and a 90-day follow-up: the method behind every AYAM recommendation.",
      path: "/methodology",
    }),
});

const LABELS: [string, string][] = [
  ["Verified", "Supported by an identified, reliable source: a lease, a lender's offer, invoices, an official statistic."],
  ["Estimate", "A calculated or reasoned approximation, with the reasoning shown so it can be challenged."],
  ["Assumption", "An input adopted for modelling. It is stated, and it is the first thing your own figures replace."],
  ["Unknown", "Not yet established. If it drives the answer, it becomes the subject of a small test."],
];

const VERDICTS: [string, string][] = [
  ["GO", "The evidence supports committing now, within written conditions."],
  ["WAIT", "Not yet. A named piece of evidence is missing, and a small test can get it."],
  ["STOP", "The case does not hold at this size or on these terms. Save the capital."],
];

function Methodology() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Methodology" }]} />
        <h1 className="sp-h1">How a GO, WAIT or STOP is reached.</h1>
        <p className="ob-lead sp-lead">
          The same method on every engagement: the answer comes first, every number carries its evidence, and the conditions
          that would reverse the call are written down before you commit.
        </p>

        <section className="sp-section">
          <h2>Five stages</h2>
          <ol className="sp-list sp-num">
            <li><b>Diagnose.</b> <span>In up to three short written questions you describe the decision. I name the number that decides it, and say if a review would not help.</span></li>
            <li><b>Frame.</b> <span>One decision, the realistic options, a fixed fee and a delivery date, agreed in writing before work starts.</span></li>
            <li><b>Analyse.</b> <span>Every figure is labeled and checked against its source. A base case, a downside case and the strongest case against.</span></li>
            <li><b>Decide.</b> <span>A written GO, WAIT or STOP, with gates, a reversal threshold and, where the answer is "not yet", a small test with its own budget.</span></li>
            <li><b>Measure.</b> <span>Check-ins during the test or rollout, and a 90-day follow-up to score the call against what happened.</span></li>
          </ol>
        </section>

        <section className="sp-section">
          <h2>Four evidence labels</h2>
          <div className="ob-glass sp-example">
            <dl>
              {LABELS.map(([l, d]) => (
                <div key={l} className="sp-example-row"><dt><em data-tag={l}>{l}</em></dt><dd>{d}</dd></div>
              ))}
            </dl>
          </div>
          <p className="sp-small">
            Every quantitative claim names its source, date and measurement period. Public evidence is kept separate from my
            interpretation of it.
          </p>
        </section>

        <section className="sp-section">
          <h2>Three verdicts</h2>
          <ul className="sp-list">
            {VERDICTS.map(([v, d]) => <li key={v}><b data-no-i18n>{v}.</b> <span>{d}</span></li>)}
          </ul>
          <p className="sp-small">A verdict is given only when the evidence supports one. Otherwise the report says what is missing.</p>
        </section>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h2>Reversal thresholds</h2>
            <p>Every recommendation states what would change it, in numbers, so you can tell early if the call was wrong.</p>
          </section>
          <section className="ob-glass sp-box">
            <h2>Small tests before big spend</h2>
            <p>Where the answer depends on an unknown, the smallest test that resolves it comes first, with a budget, a deadline and a stop rule.</p>
          </section>
        </div>

        <section className="sp-section">
          <h2>How reports are written</h2>
          <ul className="sp-list">
            <li>Conclusion first, then the reasoning: a busy owner should have the answer in the first lines.</li>
            <li>Plain, specific language about your business, not templates.</li>
            <li>Certainty stated as it is: confidence is labeled Low, Medium or High.</li>
            <li>The reasoning is shared, not just the conclusion, so the decision stays yours.</li>
          </ul>
          <p className="sp-small">
            Informed by consulting literature including Arthur N. Turner, "Consulting Is More Than Giving Advice" (Harvard
            Business Review, 1982), and David H. Maister, Charles H. Green and Robert M. Galford, <i>The Trusted Advisor</i> (2000).
          </p>
        </section>

        <section className="sp-section">
          <h2>Independence and scope</h2>
          <ul className="sp-list">
            <li>One fixed fee, agreed before work starts, the same whatever the answer.</li>
            <li>No commissions or referral fees from lenders, landlords or vendors.</li>
            <li>Every number checked and signed off by me before you receive it.</li>
            <li>Business decision analysis only: not legal, tax, accounting or investment advice.</li>
          </ul>
          <p className="sp-links"><Link to="/our-work">See the method applied in Our Work →</Link></p>
        </section>

        <SubpageCta />
      </main>
      <SampleReport />
      <SiteFooter />
    </div>
  );
}
