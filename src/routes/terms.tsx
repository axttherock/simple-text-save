import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18nStart } from "@/lib/i18n/use";
import { DISCLAIMER, MAIL, pageHead } from "@/lib/site";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () =>
    pageHead({
      title: "Terms · AYAM Strategies",
      description: "Plain-English terms for working with AYAM Strategies: scope, fixed fees, payment, refunds, confidentiality and what the work is not.",
      path: "/terms",
    }),
});

// Each section restates a commitment already made on the home page or the Privacy page; the written scope governs.
const SECTIONS: [string, string[]][] = [
  ["1. Who you are dealing with", [
    "AYAM Strategies is run by Akshat Singh Chauhan. These terms apply when you request a consultation or commission paid work.",
  ]],
  ["2. Scope is agreed in writing first", [
    "Before any paid work starts, you receive a written scope with the decision being reviewed, what you will receive, the delivery date and the fixed fee. Work starts only after you accept it. If the written scope and this page differ, the written scope applies.",
  ]],
  ["3. Fees", [
    "Fees are fixed and agreed up front. There is no hourly billing. The fee is the same whether the answer is go, wait, or stop.",
    "Prices on the site are shown for your country and are invoiced in the currency shown. AYAM adds no VAT or other tax on top: the fee shown is the fee you pay. Larger enterprises, or projects needing extensive data analysis, are quoted separately before any work begins.",
    "I take no commissions or referral fees from lenders, landlords or vendors.",
  ]],
  ["4. Payment", [
    "Review: 50% to start, 50% when the report is delivered. Review + Test: 50% to start, 50% when the test plan is delivered. Assured Rollout: 40% to start, 30% at the midpoint review, 30% when the final plan is delivered.",
    "Payment is by bank transfer against a signed engagement letter and invoice. Before any payment you receive the engagement terms, invoice, and business documents, and bank details are shared only inside that signed process — never in a cold email.",
  ]],
  ["5. Refunds and my promise", [
    "You get a full refund if you cancel before work starts.",
    "If I miss the delivery date agreed in writing, you get a full refund and the report is still yours.",
    "If the report does not give a clear go, wait, or stop, I revise it once. If the verdict is still unclear after that revision, I refund your fee.",
  ]],
  ["6. Decision Diagnostic", [
    "The Decision Diagnostic is a written entry engagement: five business days, a written go, wait, or stop, and three business days of written Q&A. Its fee is credited toward a full Review if you proceed within 60 days.",
    "Everything before payment happens in writing. No call is required at any stage; once work starts, a call to talk through the report is optional.",
  ]],
  ["7. What you provide", [
    "You provide the decision you are weighing and the figures you already trust. The analysis depends on the information you share. Every number in the report is labeled Verified, Estimate, or Unknown, so you can see what rests on your data and what does not.",
  ]],
  ["8. What is not included", [
    "Running the test, implementation, lender packages, and legal, tax or accounting advice are not included. The cost of the test itself is yours. Each plan lists what is left out.",
  ]],
  ["9. Not professional advice", [DISCLAIMER]],
  ["10. Confidentiality and your data", [
    "Your data is used only for your decision and is never a public case study unless you agree in writing. An NDA or a data processing agreement can be signed on request. The Privacy page explains what is collected and how long it is kept.",
  ]],
  ["11. The free tools", [
    "The break-even calculator, decision guides and checklist are general information. They are a rough first check, not advice on your situation.",
  ]],
  ["12. Changes and contact", [
    "If these terms change, the date below changes with them. The terms in force when your scope was agreed continue to apply to that work.",
  ]],
];

function TermsPage() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main" data-no-i18n>
        <p className="ob-kicker">Terms</p>
        <h1 className="sp-h1">Plain terms for working together.</h1>
        <p className="ob-lead sp-lead">
          Short and in plain English. They restate what the rest of this site promises, in one place.
        </p>
        {SECTIONS.map(([h, paras]) => (
          <section key={h} className="sp-section sp-terms">
            <h2>{h}</h2>
            {paras.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
        <section className="sp-section sp-terms">
          <p>
            Questions about these terms: <a href={`mailto:${MAIL}`}>{MAIL}</a>. See also the <Link to="/privacy">Privacy notice</Link>.
          </p>
          <p className="sp-small">Last updated: 23 December 2026.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
