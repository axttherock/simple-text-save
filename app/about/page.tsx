import Link from "next/link";

export const metadata = {
  title: "About & Methodology | AYAM Strategies",
  description:
    "Learn about AYAM Strategies, who built it, and the rigorous financial and economic frameworks informing Ayi's calculators and Ayo's advisory sessions.",
};

export default function AboutPage() {
  return (
    <main className="shell prose stack-sm">
      <nav className="ayi-nav" style={{ marginBottom: "1.5rem" }}>
        <Link href="/">← Back to Ayam</Link>
        <span className="mono-fine">Rigor without the consulting fees</span>
      </nav>

      <header style={{ marginBottom: "2rem" }}>
        <p className="label">Evidence-first decision intelligence</p>
        <h1 style={{ marginBottom: "0.5rem" }}>About AYAM &amp; Our Methodology</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "1.1rem" }}>
          Bringing structured diagnostic rigor, corporate finance principles, and evidence-based
          thinking to small and medium business owners worldwide.
        </p>
      </header>

      <h2>1. Why AYAM exists</h2>
      <p>
        The world&rsquo;s leading strategy consulting firms and investment banks charge tens or
        hundreds of thousands of dollars to provide elite clients with structured diagnosis,
        valuation frameworks, and stress-tested decision models.
      </p>
      <p>
        Independent and small business owners make the exact same high-stakes choices every day—can I
        safely borrow to buy this machine? Is that record month a real trend or a fluke? Am I too
        dependent on one customer? Can I afford to take cash home this month? Should I sell or keep
        pushing?
      </p>
      <p>
        Yet smaller firms are typically left with either generic accounting software, simplistic rule-of-thumb
        advice, or superficial AI chat tools prone to fabrication. <strong>AYAM was built to change that:</strong>{" "}
        a serious, calm tool that gives independent owners the clarity and analytical discipline of top-tier
        advisers, without the jargon, the ego, or the billable hours.
      </p>

      <h2>2. Core frameworks &amp; intellectual roots</h2>
      <p>
        AYAM does not guess, nor does it rely on vague platitudes. Every calculator in Ayi and every
        advisory session with Ayo is grounded in well-established economic, corporate finance, and
        decision science frameworks:
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", margin: "1.5rem 0" }}>
        <div className="card" style={{ padding: "1.2rem" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem" }}>
            Valuation &amp; Capital Budgeting (Aswath Damodaran principles)
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ink-soft)" }}>
            Used in our equipment purchase and business-sale evaluation tools. We apply standard
            payback hurdles, hurdle-rate ROI calculations, and opportunity-cost benchmarking rather
            than vanity multiples or hopeful projections.
          </p>
        </div>

        <div className="card" style={{ padding: "1.2rem" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem" }}>
            Revenue Concentration &amp; Pareto Risk (Herfindahl-Hirschman principles)
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ink-soft)" }}>
            Used in <em>Eggs in One Basket</em>. Evaluates customer portfolio dependency against
            standard concentration ceilings (flagging any single client or channel exceeding 70% as
            an immediate vulnerability requiring proactive hedges).
          </p>
        </div>

        <div className="card" style={{ padding: "1.2rem" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem" }}>
            Debt Service Coverage &amp; Asset Matching
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ink-soft)" }}>
            Used in <em>Can I Safely Borrow?</em>. Enforces strict cash flow hygiene: monthly debt
            obligations must never exceed half of a slow-week revenue stream, and loan payback
            schedules must never outlast the productive lifespan of the underlying asset.
          </p>
        </div>

        <div className="card" style={{ padding: "1.2rem" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem" }}>
            Run-Rate Anomaly Filtering
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ink-soft)" }}>
            Used in <em>Was That a Lucky Day?</em>. Uses statistical variance bands (a 1.5x baseline
            threshold) to prevent owners from mistaking temporary demand spikes for permanent baseline
            shifts before committing to overhead expansions.
          </p>
        </div>

        <div className="card" style={{ padding: "1.2rem" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.1rem" }}>
            Prudent Working Capital &amp; Tax Buffer Hygiene
          </h3>
          <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ink-soft)" }}>
            Used in <em>Safe Take-Home Cash</em>. Isolates mandatory tax reserves and committed
            operating costs from available bank balances to ensure owners never treat operational
            float as personal income.
          </p>
        </div>
      </div>

      <h2>3. Two distinct advisory companions</h2>
      <p>
        <strong>Ayi (The Simple Calculator):</strong> Pure, deterministic math. Ayi runs 100% in your
        browser with no AI and no cloud upload. Every calculation discloses its step-by-step
        arithmetic and methodology so you can audit the logic yourself.
      </p>
      <p>
        <strong>Ayo (The Consulting Owl):</strong> A calm sounding board for messy, qualitative
        decisions. Ayo helps you interrogate assumptions, uncover blind spots, and synthesize complex
        situations into a concrete next move.
      </p>

      <h2>4. Our &ldquo;No Fabrication&rdquo; pledge</h2>
      <p>
        Trust is non-negotiable. Research shows that confidence without evidence destroys businesses.
        Therefore:
      </p>
      <ul>
        <li>
          <strong>No invented answers:</strong> If reliable public data cannot be found for your
          question, AYAM explicitly presents an &ldquo;Insufficient Data&rdquo; state and suggests a
          cheap test rather than confabulating a smooth-sounding guess.
        </li>
        <li>
          <strong>No fake urgency, scarcity, or reviews:</strong> We do not use manufactured countdown
          timers, placeholder testimonials, or fictitious client logos. Every testimonial on AYAM will
          only be published with genuine consent from real business owners.
        </li>
        <li>
          <strong>Transparent citations:</strong> Every market research claim shows its evidence badge
          (Observed Fact, Model Estimate, Inference) and links directly to primary sources (World Bank,
          FRED, government statistics).
        </li>
      </ul>

      <h2>5. Human contact &amp; advisory paths</h2>
      <p>
        Behind AYAM is a dedicated team passionate about small business resilience and sound decision
        making. If you want to discuss a strategic challenge, provide feedback on our frameworks, or
        explore deeper advisory assistance, we welcome direct conversation with a real human:
      </p>
      <div
        className="card"
        style={{
          background: "var(--paper-sunk)",
          borderColor: "var(--line)",
          padding: "1.25rem 1.5rem",
          marginTop: "1rem",
        }}
      >
        <p style={{ margin: "0 0 0.5rem", fontWeight: 600 }}>Get in touch with our team:</p>
        <p style={{ margin: "0 0 0.5rem" }}>
          Email:{" "}
          <a
            href="mailto:hello@ayamstrategies.com"
            style={{ color: "var(--ayam-accent)", fontWeight: 600 }}
          >
            hello@ayamstrategies.com
          </a>
        </p>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-soft)" }}>
          Direct replies from our core strategy team. We read and respond to every note.
        </p>
      </div>

      <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--line)" }}>
        <p className="fine" style={{ color: "var(--ink-soft)" }}>
          <strong>Notice:</strong> AYAM Strategies provides business decision intelligence and
          strategic frameworks to support owner judgment. AYAM is not a law firm, accounting practice,
          or registered investment adviser, and does not provide formal legal, tax, audit, or regulated
          investment advice.
        </p>
      </div>
    </main>
  );
}
