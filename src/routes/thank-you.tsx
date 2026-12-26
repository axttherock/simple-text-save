import { useI18nStart } from "@/lib/i18n/use";
import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { fireLeadConversionOnce } from "@/lib/analytics";
import { pageHead } from "@/lib/site";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";

export const Route = createFileRoute("/thank-you")({
  component: ThankYouPage,
  head: () =>
    pageHead({ title: "Thank you · AYAM Strategies", description: "Your enquiry is in. Here is what happens next.", path: "/thank-you", noindex: true }),
});

function ThankYouPage() {
  useI18nStart();
  useEffect(() => {
    fireLeadConversionOnce();
  }, []);
  return (
    <div className="ob-root fl-root">
      <SubpageNav />
      <main className="ob-method fl-section" style={{ paddingBottom: 80 }}>
        <p className="ob-kicker">Thank you</p>
        <h1 style={{ fontSize: "clamp(34px, 5vw, 54px)", margin: 0, maxWidth: "20ch" }}>Your enquiry is in. Here is what happens next.</h1>
        <ol className="fl-steps" style={{ marginTop: 28 }}>
          <li><b aria-hidden="true">1</b><div><h3>I read it myself</h3><p>I review your decision and the public evidence about your business.</p></div></li>
          <li><b aria-hidden="true">2</b><div><h3>I reply within one working day</h3><p>You hear from me by email, with up to three short written questions about your decision.</p></div></li>
          <li><b aria-hidden="true">3</b><div><h3>You get a written answer</h3><p>If a Diagnostic or Review would help, you get the engagement terms and a fixed fee in writing. If not, I say so.</p></div></li>
        </ol>
        <div className="ob-glass" style={{ padding: 24, marginTop: 28, maxWidth: 640 }}>
          <p style={{ marginTop: 0 }}>While you wait, see the format of a written view: <a href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener">sample report (PDF)</a>.</p>
          <p style={{ marginBottom: 0 }}>Nothing arrived after a working day? Check your spam folder, or write to me: <a href="mailto:ayam.analytics@gmail.com">ayam.analytics@gmail.com</a>.</p>
        </div>
        <p style={{ marginTop: 28 }}><Link to="/">Back to AYAM Strategies</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
