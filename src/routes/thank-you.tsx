import { useI18nStart } from "@/lib/i18n/use";
import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { fireLeadConversionOnce } from "@/lib/analytics";

export const Route = createFileRoute("/thank-you")({
  component: ThankYouPage,
  head: () => ({
    meta: [
      { title: "Thank you · AYAM Strategies" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function ThankYouPage() {
  useI18nStart();
  useEffect(() => {
    fireLeadConversionOnce();
  }, []);
  return (
    <div className="ob-root fl-root">
      <header className="ob-nav">
        <Link className="ob-mark" to="/">
          <img src="/ayam-logo.png" alt="AYAM Strategies" width={110} height={44} />
        </Link>
        <nav className="ob-nav-links" aria-label="Primary">
          <Link to="/">Home</Link>
          <Link to="/first-look" className="ob-nav-pill">First Look</Link>
        </nav>
      </header>
      <main className="ob-method fl-section" style={{ paddingBottom: 80 }}>
        <p className="ob-kicker">Thank you</p>
        <h1 style={{ fontSize: "clamp(34px, 5vw, 54px)", margin: 0, maxWidth: "20ch" }}>Your enquiry is in. Here is what happens next.</h1>
        <ol className="fl-steps" style={{ marginTop: 28 }}>
          <li><b aria-hidden="true">1</b><div><h3>I read it myself</h3><p>I review your decision and the public evidence about your business.</p></div></li>
          <li><b aria-hidden="true">2</b><div><h3>I reply within one working day</h3><p>You hear from me by email, with a time for a short consultation if a First Look fits.</p></div></li>
          <li><b aria-hidden="true">3</b><div><h3>We talk it through</h3><p>If a written view would help, you get a clear scope first. If not, I say so.</p></div></li>
        </ol>
        <div className="ob-glass" style={{ padding: 24, marginTop: 28, maxWidth: 640 }}>
          <p style={{ marginTop: 0 }}>While you wait, see the format of a written view in the <a href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener">sample report (PDF)</a>.</p>
          <p style={{ marginBottom: 0 }}>Nothing arrived after a working day? Check your spam folder, or write to <a href="mailto:axtsam30@gmail.com">axtsam30@gmail.com</a>.</p>
        </div>
        <p style={{ marginTop: 28 }}><Link to="/">Back to AYAM Strategies</Link></p>
      </main>
    </div>
  );
}
