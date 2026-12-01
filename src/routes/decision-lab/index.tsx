import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { useI18nStart } from "@/lib/i18n/use";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

export const Route = createFileRoute("/decision-lab/")({
  component: DecisionLab,
  head: () =>
    pageHead({
      title: "Decision Lab: free decision tools · AYAM Strategies",
      description: "Free, private decision tools for business owners. Calculations run in your browser; nothing you type is sent anywhere.",
      path: "/decision-lab",
    }),
});

// Only tools that work today are listed (no placeholders). New calculators are added here as they ship.
function DecisionLab() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Decision Lab" }]} />
        <h1 className="sp-h1">Decision Lab: check the numbers yourself.</h1>
        <p className="ob-lead sp-lead">
          Free tools that run in your browser. Nothing you type is sent anywhere. They are a rough first check, not advice.
        </p>
        <ul className="sp-cards">
          <li>
            <Link className="ob-glass sp-card" to="/break-even">
              <span className="sp-card-q">Break-even calculator</span>
              <span className="sp-card-body">For a lease, a hire, a loan, a big purchase or a new location: the month it pays for itself, the cash it needs, and what happens if sales come in 30% lower.</span>
              <span className="sp-card-more">Open the calculator →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/decision-lab/hiring">
              <span className="sp-card-q">Hiring feasibility</span>
              <span className="sp-card-body">What a hire costs each month, the gross profit the role must add, and when it pays back, with a downside case.</span>
              <span className="sp-card-more">Open the calculator →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/decision-lab/cash-runway">
              <span className="sp-card-q">Cash runway</span>
              <span className="sp-card-body">Months until cash falls below the level you want to keep, at today's revenue and at lower revenue.</span>
              <span className="sp-card-more">Open the calculator →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/decision-lab/pricing-impact">
              <span className="sp-card-q">Pricing impact</span>
              <span className="sp-card-body">What a price change does to monthly contribution, and the most volume you can lose before it stops paying.</span>
              <span className="sp-card-more">Open the simulator →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/decision-lab/expansion">
              <span className="sp-card-q">Expansion feasibility</span>
              <span className="sp-card-body">Revenue a new site must reach, payback and cash needed, counting only sales that are new to the business.</span>
              <span className="sp-card-more">Open the calculator →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/our-work/$slug" params={{ slug: "insurance-agency-enrollment-hours" }} hash="model">
              <span className="sp-card-q">Renewals vs new customers: hours model</span>
              <span className="sp-card-body">Where should a small service team's hours go before a deadline? Compare net money kept per team hour and see which input can flip the answer.</span>
              <span className="sp-card-more">Open the model →</span>
            </Link>
          </li>
          <li>
            <Link className="ob-glass sp-card" to="/checklist">
              <span className="sp-card-q">Checklist: 10 things to fix before you sell</span>
              <span className="sp-card-body">A free checklist for owners preparing a business for sale.</span>
              <span className="sp-card-more">Open the checklist →</span>
            </Link>
          </li>
        </ul>
        <section className="sp-section">
          <h2>Facing a specific decision?</h2>
          <p><Link to="/decisions">Read the decision guides</Link>, or request a private consultation for a written answer on your own numbers.</p>
        </section>
        <SubpageCta />
      </main>
      <SiteFooter />
    </div>
  );
}
