import { Link } from "@tanstack/react-router";
import { AsMark } from "@/components/assurance/as-mark";
import { ThemeSwitch } from "@/components/theme-switch";
import { DISCLAIMER, LINKEDIN, MAIL } from "@/lib/site";

// Shared header for every page except the home page (which has its own with the region picker).
export function SubpageNav({ ctaHref = "/#book" }: { ctaHref?: string }) {
  return (
    <header className="ob-nav">
      <ThemeSwitch />
      <Link className="a-logo" to="/" aria-label="AYAM Strategies, home" data-no-i18n>
        <AsMark />
        <span className="a-logo-word">AYAM<small>Strategies</small></span>
      </Link>
      <nav className="ob-nav-links" aria-label="Primary">
        <Link to="/" className="ob-nav-hide-sm">Home</Link>
        <Link to="/break-even" className="ob-nav-hide-md">Free break-even calculator</Link>
        <Link to="/decisions" className="ob-nav-pill ob-nav-hide-sm">Guides</Link>
        <a href={ctaHref} className="ob-nav-cta">
          <span className="a-long">Request a private consultation</span>
          <span className="a-short">Request a consultation</span>
        </a>
      </nav>
    </header>
  );
}

// Shared footer for every page: who we are, where things are, how to reach us, and the legal lines.
export function SiteFooter() {
  return (
    <footer className="s-foot">
      <div className="a-wrap s-foot-grid">
        <div className="s-foot-brand">
          <Link className="a-logo s-foot-logo" to="/" aria-label="AYAM Strategies, home" data-no-i18n>
            <AsMark />
            <span className="a-logo-word">AYAM<small>Strategies</small></span>
          </Link>
          <p className="s-foot-tag" data-no-i18n>Your second brain</p>
          <p>Business consulting for owner-led businesses</p>
          <p className="s-foot-contact">
            <a data-no-i18n href={`mailto:${MAIL}`}>{MAIL}</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
        <nav aria-label="Services">
          <p className="s-foot-h">Services</p>
          <a href="/#how">How it works</a>
          <a href="/#pricing">Pricing</a>
          <a href="/#sample-report">Sample report</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <nav aria-label="Free tools">
          <p className="s-foot-h">Free tools</p>
          <Link to="/break-even">Free break-even calculator</Link>
          <Link to="/decisions">Decision guides</Link>
          <Link to="/checklist">Free checklist: 10 things to fix before you sell</Link>
        </nav>
        <nav aria-label="Company">
          <p className="s-foot-h">Company</p>
          <a href="/#founder">About</a>
          <Link to="/for-accountants">For accountants</Link>
          <a href="/#book">Contact</a>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </div>
      <div className="a-wrap s-foot-base">
        <p>{DISCLAIMER}</p>
        <p data-no-i18n>© {new Date().getFullYear()} AYAM Strategies</p>
      </div>
    </footer>
  );
}

export function SubpageCta() {
  return (
    <aside className="sp-cta">
      <p className="sp-cta-h">Want a written go, wait, or stop on your own numbers?</p>
      <p>
        I check the figures, label every number Verified, Estimate, or Unknown, and give you a short written answer with a
        small test and a stop rule. Fixed fee, agreed up front.
      </p>
      <div className="sp-cta-row">
        <a className="ob-cta" href="/#book">Request a private consultation</a>
        <Link className="ob-cta-ghost" to="/break-even">Try the free calculator</Link>
      </div>
    </aside>
  );
}
