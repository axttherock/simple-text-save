import { Link } from "@tanstack/react-router";

// Header for the standalone pages (calculator, decision guides, accountants). Same layout as the Privacy page.
export function SubpageNav() {
  return (
    <header className="ob-nav">
      <Link className="ob-mark" to="/" data-no-i18n>
        <img src="/ayam-logo.png" alt="AYAM Strategies" width={110} height={44} />
      </Link>
      <nav className="ob-nav-links" aria-label="Primary">
        <Link to="/" className="ob-nav-hide-sm">Home</Link>
        <Link to="/decisions" className="ob-nav-pill ob-nav-hide-xs">Guides</Link>
        <a href="/#book">
          <span className="a-long">Request a private consultation</span>
          <span className="a-short">Request a consultation</span>
        </a>
      </nav>
    </header>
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
