import { Link } from "@tanstack/react-router";
import { AsMark } from "@/components/assurance/as-mark";
import { CONTACT_LINE, DISCLAIMER, LINKEDIN, MAIL, PAYMENT_LINE, PROOF_LINE, X_URL } from "@/lib/site";
import { LinkedInIcon, XIcon } from "@/components/social-icons";
import { useFitRow } from "@/lib/motion";
import { Watermark } from "@/components/assurance/watermark";

// Sub-page header fit check: least important links hide first, so nothing overlaps in any language.
const SUB_ITEMS = ".a-mark, .a-logo-word, .ob-nav-links a";
const SUB_ORDER = ['.ob-nav-links a[href="/decision-lab"]', '.ob-nav-links a[href="/insights"]', '.ob-nav-links a[href="/industries"]', '.ob-nav-links a[href="/capabilities"]', '.ob-nav-links a[href="/our-work"]', '.ob-nav-links a[href="/"]', '.ob-nav-links a[href="/decisions"]'];

// Contact route above the header on every page. It scrolls away; the header below stays as it was.
export function ContactStrip() {
  return (
    <div className="a-contact">
      <div className="a-wrap a-contact-in">
        <a href="/#book">{CONTACT_LINE}</a>
        <a data-no-i18n href={`mailto:${MAIL}`}>{MAIL}</a>
      </div>
    </div>
  );
}

// Shared header for every page except the home page (which has its own with the region picker).
export function SubpageNav({ ctaHref = "/#book" }: { ctaHref?: string }) {
  useFitRow(".ob-nav", SUB_ITEMS, SUB_ORDER, "is-tight");
  return (
    <>
    {/* Same turning laurel logo behind the page as on the home page. */}
    <Watermark />
    <ContactStrip />
    <header className="ob-nav">
      <Link className="a-logo" to="/" aria-label="AYAM Strategies, home" data-no-i18n>
        <AsMark />
        <span className="a-logo-word">AYAM<small>Strategies</small></span>
      </Link>
      <nav className="ob-nav-links" aria-label="Primary">
        <Link to="/" className="ob-nav-hide-sm">Home</Link>
        <Link to="/capabilities" className="ob-nav-hide-md">Capabilities</Link>
        <Link to="/industries" className="ob-nav-hide-md">Industries</Link>
        <Link to="/our-work" className="ob-nav-hide-sm">Our work</Link>
        <Link to="/insights" className="ob-nav-hide-md">Insights</Link>
        <Link to="/decision-lab" className="ob-nav-hide-md">Decision Lab</Link>
        <Link to="/decisions" className="ob-nav-pill ob-nav-hide-sm">Guides</Link>
        <a href={ctaHref} className="ob-nav-cta">Private consultation</a>
      </nav>
    </header>
    </>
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
            <a href="/#book">{CONTACT_LINE}</a>
            <a data-no-i18n href={`mailto:${MAIL}`}>{MAIL}</a>
          </p>
          <p className="soc-links">
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedInIcon /></a>
            <a href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="X" title="X"><XIcon /></a>
          </p>
        </div>
        <nav aria-label="Services">
          <p className="s-foot-h">Services</p>
          <Link to="/capabilities">Capabilities</Link>
          <Link to="/industries">Industries</Link>
          <Link to="/methodology">Methodology</Link>
          <a href="/#pricing">Pricing</a>
          <a href="/methodology#sample-report">Sample report</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <nav aria-label="Free tools">
          <p className="s-foot-h">Free tools</p>
          <Link to="/decision-lab">Decision Lab</Link>
          <Link to="/insights">Research and insights</Link>
          <Link to="/search">Search</Link>
          <Link to="/break-even">Free break-even calculator</Link>
          <Link to="/decisions">Decision guides</Link>
          <Link to="/checklist">Free checklist: 10 things to fix before you sell</Link>
        </nav>
        <nav aria-label="Company">
          <p className="s-foot-h">Company</p>
          <Link to="/about">About</Link>
          <Link to="/our-work">Our work</Link>
          <Link to="/for-accountants">For accountants</Link>
          <a href="/#book">Contact</a>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </div>
      <div className="a-wrap s-foot-base">
        <p>{PAYMENT_LINE}</p>
        <p data-no-i18n>{PROOF_LINE}</p>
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
