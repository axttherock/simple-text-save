import { createFileRoute, Link } from "@tanstack/react-router";
import { DISCLAIMER, LINKEDIN, X_URL, pageHead } from "@/lib/site";
import { LinkedInIcon, XIcon } from "@/components/social-icons";
import { useI18nStart } from "@/lib/i18n/use";
import { SiteFooter, SubpageCta, SubpageNav } from "@/components/subpage-nav";
import { Breadcrumbs } from "@/components/consulting-ui";

export const Route = createFileRoute("/about")({
  component: About,
  head: () =>
    pageHead({
      title: "About AYAM Strategies and its founder · AYAM Strategies",
      description:
        "AYAM Strategies is an independent consulting practice for owner-led businesses, founded by Akshat Singh Chauhan, MBA. Fixed fees, labeled evidence, written GO / WAIT / STOP.",
      path: "/about",
    }),
});

function About() {
  useI18nStart();
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Akshat Singh Chauhan",
    jobTitle: "Founder, AYAM Strategies",
    sameAs: [LINKEDIN],
  };
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About" }]} />
        <h1 className="sp-h1">An independent second brain for consequential decisions.</h1>
        <p className="ob-lead sp-lead">
          AYAM Strategies is an independent consulting practice for owner-led businesses, mostly with 1 to 250 employees,
          primarily in the United States. It exists to give owners a clear, written answer before they commit capital.
        </p>

        <section className="sp-section a-about" aria-labelledby="founder-h">
          <img src="/akshat-founder.webp" alt="Akshat Singh Chauhan" width={160} height={238} loading="lazy" />
          <div>
            <h2 id="founder-h">Akshat Singh Chauhan, MBA</h2>
            <p>
              Consultant and founder of AYAM Strategies. Every report is personally checked and approved by me. Your data is
              used only for your decision and is never a public case study unless you agree in writing. An NDA can be signed
              on request.
            </p>
            <p className="sp-links">
              <a className="soc-inline" href={LINKEDIN} target="_blank" rel="noopener noreferrer"><LinkedInIcon /><span>LinkedIn profile</span></a>
              <a className="soc-inline" href={X_URL} target="_blank" rel="noopener noreferrer"><XIcon /><span data-no-i18n>@AyamStrategies</span></a>
            </p>
          </div>
        </section>

        <div className="sp-pair">
          <section className="ob-glass sp-box">
            <h2>What I do</h2>
            <p>
              Independent analysis of one major commitment at a time: a lease, a loan, a key hire, an expansion, a large
              purchase or a pricing change. You get a written GO, WAIT or STOP with every number labeled.
            </p>
          </section>
          <section className="ob-glass sp-box">
            <h2>What I do not do</h2>
            <p>{DISCLAIMER}</p>
          </section>
        </div>

        <section className="sp-section" aria-labelledby="who-h">
          <h2 id="who-h">Who checks what</h2>
          <table className="a-table">
            <thead>
              <tr><th scope="col">Who</th><th scope="col">What they check</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Your accountant</th><td>Tax, the books, and how the deal is recorded.</td></tr>
              <tr className="is-us"><th scope="row">AYAM</th><td>Whether the decision itself makes sense: the numbers, the risks, a small test, and a written stop rule.</td></tr>
            </tbody>
          </table>
        </section>

        <section className="sp-section">
          <h2>Principles</h2>
          <ul className="sp-list">
            <li>Independent judgment: the fee is fixed and the same whatever the answer.</li>
            <li>Evidence first: every figure labeled Verified, Estimate, Assumption or Unknown.</li>
            <li>Small experiments before large financial commitments.</li>
            <li>Explicit assumptions and written reversal thresholds.</li>
            <li>Confidentiality by default.</li>
            <li>Human-reviewed recommendations, signed off personally.</li>
          </ul>
        </section>

        <section className="sp-section">
          <ul className="sp-links">
            <li><Link to="/methodology">How a GO, WAIT or STOP is reached →</Link></li>
            <li><Link to="/our-work">Our work →</Link></li>
            <li><a href="/#pricing">Fixed fees →</a></li>
          </ul>
        </section>

        <SubpageCta />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </main>
      <SiteFooter />
    </div>
  );
}
