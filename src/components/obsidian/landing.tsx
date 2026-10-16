import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Instruments } from "@/components/obsidian/instruments";
import { CaseStudies } from "@/components/obsidian/cases";
import { RISK_BUFFERS, type AyiRiskLevel } from "@/lib/ayi/defaults";
import { shouldIBuyThis } from "@/lib/ayi/shouldIBuyThis";
import { money } from "@/lib/ayi/validation";
import { relayInquiry, sendInquiry } from "@/lib/send-inquiry";
import type { DecisionKind } from "@/lib/brief";

const MAIL = "axtsam30@gmail.com";
const MAIL_ALT = "akshatsinghchauhan38@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";

export function ObsidianPage() {
  const [armed, setArmed] = useState(false);
  const audio = useDeskAudio();
  useScrollReveal();
  const scrolling = useScrollGlow();

  function openProof() {
    document.getElementById("proof")?.scrollIntoView({ behavior: "smooth" });
  }

  function openBook() {
    setArmed(true);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="ob-root">
      <header className="ob-nav">
        <a className="ob-mark" href="#top">
          <img src="/ayam-logo.png" alt="AYAM Strategies" width={110} height={44} />
        </a>
        <nav className="ob-nav-links" aria-label="Primary">
          <a href="#proof">Sample analyses</a>
          <a href="#how" className="ob-nav-hide-sm">
            How it works
          </a>
          <a href="#founder" className="ob-nav-hide-sm">
            About
          </a>
          <Link to="/first-look" className="ob-nav-pill">First Look</Link>
        </nav>
      </header>

      <main id="top">
        <Hero onBook={openBook} onProof={openProof} />
        <WhyDifferent />
        <GetDont />
        <Proof />
        <CaseStudies />
        <HowItWorks />
        <Offer onBook={openBook} />
        <Plans />
        <Founder />
        <Ethics />
        <Desk audio={audio} />
        <Lexicon />
        <Faq />
        <Close armed={armed} onReady={audio.chime} />
      </main>

      <div className={`ob-scroll-glow${scrolling ? " is-on" : ""}`} aria-hidden="true" />
    </div>
  );
}

function useScrollGlow() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    let active = false;
    const onScroll = () => {
      if (!active) {
        active = true;
        setOn(true);
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        active = false;
        setOn(false);
      }, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);
  return on;
}

function useScrollReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("main > section, main > footer, .ob-close"));
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    nodes.forEach((n) => n.classList.add("ob-reveal"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-visible", e.isIntersecting)),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => {
      io.disconnect();
      nodes.forEach((n) => n.classList.remove("ob-reveal", "is-visible"));
    };
  }, []);
}

function CostFigure() {
  return (
    <figure className="ob-figure ob-glass ob-pad">
      <p className="ob-eyebrow">Figure 1 · Illustrative</p>
      <h3>Decide before you spend.</h3>
      <div className="ob-figure-scroll"><svg viewBox="0 0 520 220" role="img" aria-label="Illustrative chart: money at risk rises steadily when you spend first and learn later; with a small test first it stays low until the go decision.">
        <line x1="50" y1="180" x2="500" y2="180" stroke="currentColor" strokeOpacity=".35" />
        <line x1="50" y1="20" x2="50" y2="180" stroke="currentColor" strokeOpacity=".35" />
        <path d="M50 175 C 160 150, 260 90, 490 30" fill="none" stroke="#e8b4b0" strokeWidth="3" strokeDasharray="7 6" />
        <path d="M50 175 L 230 165 L 260 165" fill="none" stroke="#c43a5a" strokeWidth="3" />
        <path d="M260 165 C 340 140, 420 110, 490 95" fill="none" stroke="#c43a5a" strokeWidth="3" />
        <line x1="260" y1="40" x2="260" y2="180" stroke="currentColor" strokeOpacity=".4" strokeDasharray="3 4" />
        <text x="266" y="52" fontSize="12" fill="currentColor">Go / stop point</text>
        <line x1="66" y1="22" x2="94" y2="22" stroke="#e8b4b0" strokeWidth="3" strokeDasharray="7 6" />
        <text x="102" y="26" fontSize="12" fill="#e8b4b0">Spend first, learn later</text>
        <line x1="66" y1="42" x2="94" y2="42" stroke="#c43a5a" strokeWidth="3" />
        <text x="102" y="46" fontSize="12" fill="#c43a5a">Small test, then decide</text>
        <text x="275" y="205" fontSize="11" fill="currentColor" textAnchor="middle">Time →</text>
        <text x="20" y="100" fontSize="11" fill="currentColor" transform="rotate(-90 20 100)" textAnchor="middle">Money at risk</text>
      </svg></div>
      <figcaption className="ob-note">
        <strong>What this means:</strong> a small test keeps the money at risk low until the numbers say go. Shape is
        illustrative, not data.
      </figcaption>
    </figure>
  );
}

function MethodFlow() {
  const steps = ["Frame", "Gather", "Label", "Model", "Sign & test"];
  return (
    <figure className="ob-figure">
      <p className="ob-eyebrow">Figure 2 · The method at a glance</p>
      <svg viewBox="0 0 560 90" role="img" aria-label="Five steps: Frame, Gather, Label, Model, Sign and test.">
        {steps.map((label, i) => (
          <g key={label} transform={`translate(${12 + i * 110} 20)`}>
            <rect width="92" height="44" rx="22" fill="none" stroke="#e8b4b0" strokeOpacity=".7" />
            <text x="46" y="27" fontSize="13" fill="currentColor" textAnchor="middle">{label}</text>
            {i < steps.length - 1 && <path d="M96 22 h12 m-5 -4 l5 4 l-5 4" fill="none" stroke="#c43a5a" strokeWidth="2" />}
          </g>
        ))}
      </svg>
      <ol className="ob-flow-sm" aria-hidden="true">
        {steps.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ol>
    </figure>
  );
}

function Hero({ onBook, onProof }: { onBook: () => void; onProof: () => void }) {
  return (
    <section className="ob-hero">
      <p className="ob-kicker">Decision Contracts · AYAM Strategies</p>
      <h1>Test it small before you spend big.</h1>
      <p className="ob-lead ob-measure">
        Know if your next big bet pays before you make it. A small test first, every number labeled, a written stop
        rule, and one exact fee that stays the same whatever the answer. A new line, a second site, a key hire, a loan. One expensive go-or-stop decision, turned into numbers you can
        check. Each figure is labeled Verified, Estimate or Unknown. AI-crafted with a person&apos;s artistic approach: I
        check every number and sign off before anything reaches you.
      </p>
      <div className="ob-hero-actions">
        <button className="ob-cta" type="button" onClick={onBook}>
          Request a private consultation
        </button>
        <button className="ob-cta-ghost" type="button" onClick={onProof}>
          See real analysis
        </button>
      </div>
      <p className="ob-offer-tease">
        Limited-time offer: your first Decision Report, <s>$2,000</s> <strong>complimentary</strong>. Through November 30, 2026.
      </p>
      <p className="ob-obj">
        Do you need my books? Not for the call. What if the answer is stop? Then it worked.
      </p>
    </section>
  );
}

const USPS = [
  ["Test small before the big spend", "Decision and test and the Full plan include a small test with its own budget, timeline, and success numbers."],
  ["Every number is labeled", "Every figure in every plan is marked Verified, Estimate, or Unknown."],
  ["A written stop rule", "The 90-day and Full plans include written stop and change-course points. The Full plan sets a threshold for each stage."],
  ["One exact price", "$4,000, $8,000, or $14,000, agreed in writing. No ranges, no hourly billing."],
  ["The same fee whatever the answer", "The fee is fixed before work starts. I take no commissions or referral fees from lenders, landlords, or vendors."],
  ["Help after the decision, without a retainer", "Check-ins during the test and the rollout are part of the fixed fee."],
  ["A short answer in plain English", "The Focused report is 2-3 pages and ends with go, wait, or stop."],
];

const STATS = [
  ["97%", "offer no small test before the big spend"],
  ["94%", "don't label how certain their numbers are"],
  ["94%", "set no written stop rule"],
  ["94%", "publish no refund terms"],
];

function WhyDifferent() {
  return (
    <section className="ob-method" id="why">
      <div className="ob-glass ob-pad ob-stats-strip">
        <p className="ob-kicker">Independent market review · October 2026</p>
        <h2>What most advisory firms leave out.</h2>
        <p className="ob-lead">I reviewed the published pricing and service pages of 31 advisory firms across 10 countries.</p>
        <div className="ob-stat-tiles">
          {STATS.map(([n, cap]) => (
            <div key={cap} className="ob-stat-tile">
              <b>{n}</b>
              <span>{cap}</span>
            </div>
          ))}
        </div>
        <p className="ob-stats-close">Every one of these is included at AYAM, in writing.</p>
      </div>
      <p className="ob-kicker">Why AYAM is different</p>
      <h2>Seven things you get here.</h2>
      <div className="ob-usps">
        {USPS.map(([title, proof], i) => (
          <article key={title} className="ob-glass ob-pad ob-usp">
            <p className="ob-kicker">{String(i + 1).padStart(2, "0")}</p>
            <h3>{title}</h3>
            <p>{proof}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function GetDont() {
  const get = [
    "One Decision Contract: a short written plan for your decision that you can act on",
    "Every number labeled Verified, Estimate, or Unknown",
    "A go, wait, or stop — with change-course points written down",
    "A small test you can run before a big bet",
  ];
  const dont = [
    "A retainer for “strategy” with no end",
    "A slide deck that cannot be checked",
    "Numbers invented to fill a blank",
    "Your data used to train anything or shown to anyone else",
  ];
  return (
    <section className="ob-method" id="scope">
      <p className="ob-kicker">The offer</p>
      <h2>What you get. What you don&apos;t.</h2>
      <div className="ob-split-cols">
        <article className="ob-glass ob-pad">
          <h3>What you get</h3>
          <ul className="ob-checklist">
            {get.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="ob-glass ob-pad">
          <h3>What you don&apos;t</h3>
          <ul className="ob-checklist ob-checklist-mute">
            {dont.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
      <CostFigure />
      <p className="ob-fit">
        <strong>For:</strong> owner-led businesses facing one expensive call — a line, a site, a hire, a loan.{" "}
        <strong>Not for:</strong> ongoing marketing work or open-ended retainers.
      </p>
    </section>
  );
}

function Proof() {
  const cards = [
    {
      label: "A US seed-cracker brand",
      decision: "Should a second production line fill — and does that reach a nine-figure sales goal?",
      finding:
        "Small packs earned about 2.7× more per ounce than the large club-store box. Same product, same oven. Filling both lines at today’s mix looked like roughly double this year’s sales — useful, but not the long goal on its own. The lever was price per ounce, not just more packs.",
      labels: [
        ["Pack price gap", "Verified"],
        ["Two-line sales range", "Estimate"],
        ["Customer payment terms", "Unknown"],
      ] as const,
      gets: "A go / wait / stop on the line, with the price-per-ounce bar written down and a 90-day checkpoint.",
    },
    {
      label: "A Brazilian premium food brand",
      decision: "Where should corporate gifting, new stores and franchise partners start?",
      finding:
        "Year-end bonus pay in the country is large and lands heavily where the brand already sells — so gifting learns fast before Christmas, then feeds store and franchise maps. A scored shortlist of real companies came first; high-income districts at about 3× the city average ranked for stores.",
      labels: [
        ["Bonus-pay calendar", "Verified"],
        ["District income multiple", "Estimate"],
        ["Margin per gift kit", "Unknown"],
      ] as const,
      gets: "A scored target list, a city and district screen, a partner scorecard, and a 30-60-90 day order of work.",
    },
  ];
  return (
    <section className="ob-method" id="proof">
      <p className="ob-kicker">Proof you can check</p>
      <h2>Sample analyses. Names removed.</h2>
      <p className="ob-lead ob-measure">
        Sample analyses built from public data, to show the method. Every claim is labeled Verified, Estimate, or Unknown, and each ends with a short, plain answer.
      </p>
      <div className="ob-proof-grid">
        {cards.map((card) => (
          <article key={card.label} className="ob-glass ob-pad ob-proof-card">
            <p className="ob-kicker">Sample analysis, built from public sources</p>
            <h3>{card.label}</h3>
            <p className="ob-proof-q">{card.decision}</p>
            <p>{card.finding}</p>
            <ul className="ob-label-row">
              {card.labels.map(([name, tag]) => (
                <li key={name}>
                  <span>{name}</span>
                  <em data-tag={tag}>{tag}</em>
                </li>
              ))}
            </ul>
            <p className="ob-note">
              <strong>What the owner gets:</strong> {card.gets}
            </p>
          </article>
        ))}
      </div>
      <div className="ob-glass ob-pad ob-methodology">
        <h3>Methodology</h3>
        <MethodFlow />
        <ol>
          <li>Frame the one decision and what a “go” must clear.</li>
          <li>Gather public data, then the owner&apos;s own numbers.</li>
          <li>Label every figure Verified, Estimate, or Unknown.</li>
          <li>Model the scenarios and find the threshold that decides it.</li>
          <li>A person signs it — then a small test before the big bet.</li>
        </ol>
        <p className="ob-note">
          Every business is different. We meet challenges as they come and adapt the method to your situation.
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    ["01", "Frame one decision", "Name the money question. Not the whole business, one bet. Your fee and delivery date are set in writing."],
    ["02", "Cut the data and label it", "Each figure is labeled Verified, Estimate, or Unknown. If we don't know a number, we say so."],
    ["03", "Draft, then I check it", "AI helps with the first draft. I check it and sign off before anything goes to you."],
    ["04", "A small test, then the stop rule", "A short, written go, wait, or stop. Then a small test and the point where you stop or change course."],
  ];
  return (
    <section className="ob-method" id="how">
      <p className="ob-kicker">Method</p>
      <h2>How it works</h2>
      <div className="ob-steps ob-steps-4">
        {steps.map(([n, title, body]) => (
          <article key={n} className="ob-glass">
            <p className="ob-kicker">{n}</p>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <div className="ob-cta-row ob-sample">
        <a className="ob-sample-link" href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener" download>
          See a sample Decision Report
        </a>
        <a className="ob-sample-link" href="/AYAM-Sample-Decision-Contract.pdf" target="_blank" rel="noopener" download>
          See a sample Decision Contract
        </a>
        <p className="ob-obj">A two-page report and a one-page contract. Plain words. Names removed.</p>
      </div>
    </section>
  );
}

const PLANS = [
  {
    id: "A",
    name: "Focused decision",
    body: "One decision, tested on paper: the numbers, the risks, and a clear go, wait, or stop.",
    price: "$4,000",
    gaps: [["Every number is labeled.", "Most firms hand you projections without saying which numbers are solid. Here, every figure is marked Verified, Estimate, or Unknown."], ["A short answer in plain English.", "Most firms deliver a long report or slide deck. Here, you get a 2-3 page go, wait, or stop report you can read in ten minutes."], ["A set delivery date.", "Most firms say the timeline is custom. Here, the date for your report is set in writing before work starts, about 3 weeks out."], ["One exact price.", "Most firms show a range or a starting price. Here, the price is $4,000. No hourly billing."]],
    terms: "50% to start, 50% when the report is delivered.",
    gets: [
      "A scoping call to frame your one decision",
      "Every number labeled Verified, Estimate, or Unknown",
      "A base case and a downside case",
      "The case against: the strongest reasons not to go ahead",
      "A 2-3 page go, wait, or stop report plus the Excel model",
      "A results call and two rounds of review",
      "Signed by me",
    ],
    time: "Usually about 3 weeks.",
    provide: "The decision you are weighing and the figures you already trust. Full books are not needed.",
    receive: "A signed 2-3 page Decision Report, the Excel model, and a results call.",
    excludes: "Running the test, implementation, lender packages, and legal, tax, or accounting advice.",
  },
  {
    id: "B",
    name: "Decision and test",
    body: "Everything in Focused decision, plus one small test before the big spend.",
    price: "$8,000",
    gaps: [["Test it small before you spend big.", "Most firms stop at a report. Here, we design a small test with its own budget, timeline, and success numbers, so you can try it before you commit the full amount."], ["A written stop rule.", "Most firms never say when to pull back. Here, you get written points that tell you when to stop or change course."], ["Check-ins during the test.", "Most firms end the work at delivery. Here, we check in every two weeks throughout the test."], ["The answer doesn't change the fee.", "Here, the fee is the same whether the answer is go, wait, or stop."]],
    terms: "50% to start, 50% when the test plan is delivered.",
    gets: [
      "Everything in Focused decision",
      "One small test design: budget, length, and the numbers that count as success",
      "Written points for stopping or changing course",
      "Six check-ins, one every two weeks",
      "Email replies within 2 business days",
      "An end-of-test update",
    ],
    time: "Usually about 90 days, including the test.",
    provide: "Your figures, plus the results of the small test as you run it.",
    receive: "The Decision Report and model, a written test plan with stop points, and an end-of-test update.",
    excludes: "The cost of the test itself, running the test, managing staff or vendors, implementation, and legal or tax advice.",
  },
  {
    id: "C",
    name: "Full Decision Contract",
    body: "Everything in Decision and test, plus a staged rollout written down and signed.",
    price: "$14,000",
    gaps: [["A summary for your lender, included.", "Most firms leave this out or charge extra for it. Here, you get a one-page summary for your lender or partner at no extra cost."], ["A staged rollout with a threshold for each stage.", "You commit money one stage at a time, and only after the previous stage hits its number."], ["Monthly check-ins during rollout.", "Most firms leave after the report or move you onto a monthly retainer. Here, monthly check-ins through rollout are part of the fixed fee."], ["A signed one-page Decision Contract.", "It records what we agreed, the numbers that matter, and when to stop. I sign it myself."]],
    terms: "40% to start, 30% at the midpoint review, 30% on the signed contract.",
    gets: [
      "Everything in Decision and test",
      "A staged rollout with a threshold for each stage",
      "A one-page summary for lenders or partners",
      "Up to three scenarios",
      "Monthly check-ins during the rollout",
      "A signed one-page Decision Contract",
    ],
    time: "Timeline agreed on the first consultation.",
    provide: "Your figures and test results at each stage of the rollout.",
    receive: "A staged rollout plan with thresholds, a summary page for lenders or partners, and a signed one-page Decision Contract.",
    excludes: "Running the test, implementation, raising money, guaranteeing results, and legal or tax advice. Multi-site or heavy-data projects are quoted separately.",
  },
];

function Offer({ onBook }: { onBook: () => void }) {
  return (
    <section className="ob-method" id="offer">
      <article className="ob-glass ob-pad ob-offer">
        <p className="ob-kicker">Introductory offer · Limited time</p>
        <h2 className="ob-offer-title">Your first Decision Report</h2>
        <p className="ob-offer-price">
          <s className="ob-offer-was">$2,000</s>
          <span className="ob-offer-free">Complimentary</span>
        </p>
        <p className="ob-lead">
          For a limited time, your first Decision Report is complimentary. One decision, your numbers, and a clear go, wait,
          or stop. No card needed.
        </p>
        <p className="ob-offer-deadline">Offer available through November 30, 2026.</p>
        <button className="ob-cta" type="button" onClick={onBook}>
          Request a private consultation
        </button>
        <p className="ob-note">One complimentary report per business. Paid engagements are optional afterward.</p>
      </article>
    </section>
  );
}

function Plans() {
  return (
    <section className="ob-method" id="plans">
      <p className="ob-kicker">Plans</p>
      <h2>Three ways to engage.</h2>
      <p className="ob-lead ob-measure">
        One fixed fee, agreed before work starts. No hourly billing.
      </p>
      <div className="ob-glass ob-pad ob-sample-table">
        <p className="ob-kicker">Example only · not a real client</p>
        <h3>How labeled numbers look</h3>
        <table>
          <thead>
            <tr><th>Figure</th><th>Value</th><th>Label</th><th>Why</th></tr>
          </thead>
          <tbody>
            <tr><td>Cost of the new equipment</td><td>$20,000</td><td><em data-tag="Verified">Verified</em></td><td>Supplier quote on file</td></tr>
            <tr><td>Extra sales per working day</td><td>$300</td><td><em data-tag="Estimate">Estimate</em></td><td>Worked out from last year&apos;s busy days</td></tr>
            <tr><td>Customer payment delay</td><td>—</td><td><em data-tag="Unknown">Unknown</em></td><td>No records yet, so it stays blank</td></tr>
          </tbody>
        </table>
      </div>
      <div className="ob-plans">
        {PLANS.map((plan) => (
          <article key={plan.id} className="ob-glass ob-pad ob-plan">
            <p className="ob-kicker">Plan {plan.id}</p>
            <h3>{plan.name}</h3>
            <p className="ob-plan-price"><strong>{plan.price}</strong> USD</p>
            <p>{plan.body}</p>
            <p className="ob-plan-gets-label"><strong>What&apos;s included</strong></p>
            <ul className="ob-checklist">
              {plan.gets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="ob-plan-gaps">
              <p className="ob-plan-gets-label"><strong>What you get here that&apos;s usually missing</strong></p>
              <ul>
                {plan.gaps.map(([title, body]) => (
                  <li key={title}>
                    <strong>{title}</strong> {body}
                  </li>
                ))}
              </ul>
            </div>
            <dl className="ob-plan-facts">
              <dt>Timeline</dt>
              <dd>{plan.time}</dd>
              <dt>What you provide</dt>
              <dd>{plan.provide}</dd>
              <dt>What you receive</dt>
              <dd>{plan.receive}</dd>
              <dt>Payment terms</dt>
              <dd>{plan.terms}</dd>
              <dt>Not included</dt>
              <dd>{plan.excludes}</dd>
            </dl>
          </article>
        ))}
      </div>
      <p className="ob-lead ob-measure">
        Payment by bank transfer, PayPal, or card, invoiced in USD. Nothing is due until we agree on the scope in writing.
      </p>
      <p className="ob-note ob-measure">
        <strong>What affects the fee:</strong> Fees are fixed for owner-led businesses. Larger enterprises or projects
        needing extensive data analysis are quoted separately after the first consultation, before any work begins.
      </p>
      <p className="ob-note ob-measure">
        <strong>Industry pricing:</strong> Dental and healthcare practices: Focused decision $4,500. Decision and test and the Full plan stay at the standard
        fees above.
      </p>
      <p className="ob-note ob-measure"><strong>Upgrade credit:</strong> Your Focused decision fee counts toward Decision and test if you upgrade within 60 days.</p>
      <div className="ob-glass ob-pad ob-promises">
        <p>
          <strong>Independence.</strong> My fee is the same whether the answer is go, wait, or stop. I take no commissions
          or referral fees from lenders, landlords, or vendors.
        </p>
        <p>
          <strong>Guarantee.</strong> If you don&apos;t get a clear go, wait, or stop with the numbers behind it, I keep
          working at no extra charge. Full refund if you cancel before work starts.
        </p>
      </div>
      <div className="ob-glass ob-pad" id="inside">
        <h3>What&apos;s inside your report</h3>
        <ul className="ob-checklist">
          <li>The one decision, in a sentence</li>
          <li>Every number labeled Verified, Estimate, or Unknown</li>
          <li>A base case and a downside case</li>
          <li>The case against going ahead</li>
          <li>The one number that decides it</li>
          <li>A clear go, wait, or stop, with the next step</li>
        </ul>
        <p className="ob-note">Every report is personally checked and signed by Akshat Singh Chauhan, MBA.</p>
      </div>
      <p className="ob-obj">Not sure which fits? We decide together in your first consultation.</p>
    </section>
  );
}

function Founder() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "-15% 0px -20% 0px",
      threshold: 0,
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className={`ob-method ob-founder${inView ? " is-in" : ""}`} id="founder">
      <p className="ob-kicker">About</p>
      <div className="ob-founder-grid">
        <img
          className="ob-founder-photo"
          src="/akshat-founder.webp"
          alt="Akshat Singh Chauhan, Consultant, AYAM Strategies"
          width={240}
          height={357}
          loading="lazy"
        />
        <div className="ob-founder-text">
          <h2>Akshat Singh Chauhan</h2>
          <p className="ob-founder-role">Consultant</p>
          <p className="ob-founder-name">M.B.A.</p>
          <div className="ob-vision">
            <p className="ob-vision-label">My vision</p>
            <p>High-level consulting, made reachable.</p>
            <p>For every small enterprise, anywhere in the world.</p>
            <p>Delivered with full professional rigor.</p>
          </div>
          <a className="ob-textlink" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn profile
          </a>
        </div>
      </div>
    </section>
  );
}

const LEXICON = [
  {
    term: "Decision Contract",
    name: "One bet, written",
    body: "A single go-or-stop question, the numbers that decide it, and the checkpoint where you change course.",
  },
  {
    term: "Verified / Estimate / Unknown",
    name: "Honesty labels",
    body: "Verified has a source. Estimate shows how it was worked out. Unknown means we don't have the number yet, and we never fill the gap with a guess.",
  },
  {
    term: "Discounted cash flow (DCF)",
    name: "What future cash is worth today",
    body: "Money that arrives in five years is worth less than money today. This adds up future cash and adjusts it to today's value.",
  },
  {
    term: "Debt service coverage",
    name: "Can the business carry the loan?",
    body: "Cash coming in, compared with the loan payments due. Like checking your pay covers the mortgage in a slow month.",
  },
  {
    term: "Haircut",
    name: "A safety cut",
    body: "Trimming a hopeful number before relying on it. Like planning on 8 sunny days when the forecast says 10.",
  },
  {
    term: "Gated pilot",
    name: "A small test with a stop rule",
    body: "Try the idea small. Agree in advance what result means go on, change or stop.",
  },
];

function Lexicon() {
  return (
    <section className="ob-method" id="lexicon">
      <p className="ob-kicker">Tools and terms</p>
      <h2>Terms, in plain words.</h2>
      <div className="ob-lex">
        {LEXICON.map((item) => (
          <article key={item.name} className="ob-glass">
            <p className="ob-kicker">{item.term}</p>
            <h3>{item.name}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Desk({ audio }: { audio: DeskAudio }) {
  return (
    <section className="ob-bento-wrap" id="desk">
      <p className="ob-kicker">Tools and terms</p>
      <h2>Free tools to try.</h2>
      <p className="ob-lead ob-measure">Optional. A quick check with your own numbers. It is not a Decision Contract.</p>
      <div className="ob-bento">
        <Purchase audio={audio} />
      </div>
      <Instruments />
    </section>
  );
}

function Purchase({ audio }: { audio: DeskAudio }) {
  const [cost, setCost] = useState("20000");
  const [daily, setDaily] = useState("300");
  const [days, setDays] = useState("5");
  const [risk, setRisk] = useState<AyiRiskLevel>("a-bit-risky");
  const isExample = cost === "20000" && daily === "300" && days === "5";
  const costN = Number(cost);
  const dailyN = Number(daily);
  const daysN = Number(days);
  const ready = cost.trim() !== "" && daily.trim() !== "" && days.trim() !== "";
  const rate = 0.035 + RISK_BUFFERS[risk];
  const yearly = ready ? dailyN * daysN * 50 : null;
  const bar = ready ? costN * rate : null;
  let reading = "";
  if (ready) {
    try {
      const out = shouldIBuyThis({
        cost: { value: costN, source: "user" },
        dailyExtra: { value: dailyN, source: "user" },
        daysPerWeek: { value: daysN, source: "user" },
        riskLevel: risk,
      });
      reading = out.message;
    } catch (caught) {
      reading = caught instanceof Error ? caught.message : "That figure cannot be used.";
    }
  }

  const chime = useRef(audio.chime);
  chime.current = audio.chime;
  const verdict = !reading ? "" : reading.startsWith("Nice") ? "yes" : reading.startsWith("This is a close") ? "close" : "no";
  const firstVerdict = useRef(true);
  useEffect(() => {
    if (firstVerdict.current) {
      firstVerdict.current = false;
      return;
    }
    if (verdict) chime.current();
  }, [verdict]);

  return (
    <article className="ob-glass ob-card-chat" onMouseEnter={audio.hum}>
      <header className="ob-desk-head">
        <div>
          <p className="ob-kicker">Quick check</p>
          <h3>Can I afford to expand?</h3>
          {isExample && <p className="ob-example">Example: change the numbers.</p>}
        </div>
      </header>
      <div className="ob-split">
        <div>
          <label className="ob-field">
            <span>Cost of the equipment or the extra space</span>
            <span className="ob-control">
              <i>$</i>
              <input inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>Extra earned on a day you use it</span>
            <span className="ob-control">
              <i>$</i>
              <input inputMode="decimal" value={daily} onChange={(event) => setDaily(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>Days each week</span>
            <span className="ob-control">
              <input inputMode="decimal" value={days} onChange={(event) => setDays(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>How risky is the extra</span>
            <select value={risk} onChange={(event) => setRisk(event.target.value as AyiRiskLevel)}>
              <option value="pretty-safe">Pretty safe</option>
              <option value="a-bit-risky">A bit risky</option>
              <option value="really-risky">Really risky</option>
            </select>
          </label>
        </div>
        <div className="ob-tree" aria-label="Drafted reading">
          <p>Drafted reading</p>
          <ol>
            <li>
              <span>Yearly extra, 50 working weeks</span>
              <b>{yearly === null ? "—" : money(yearly)}</b>
              <em>{yearly === null ? "Unknown" : "Estimate"}</em>
            </li>
            <li>
              <span>Return it must beat</span>
              <b>{Math.round(rate * 1000) / 10}%</b>
              <em>Estimate</em>
            </li>
            <li>
              <span>Yearly amount it must clear</span>
              <b>{bar === null ? "—" : money(bar)}</b>
              <em>{bar === null ? "Unknown" : "Estimate"}</em>
            </li>
            <li>
              <span>Left over after that</span>
              <b>{yearly === null || bar === null ? "—" : money(yearly - bar)}</b>
              <em>{yearly === null || bar === null ? "Unknown" : "Estimate"}</em>
            </li>
          </ol>
          <p className="ob-result">
            {reading ||
              "Enter the three figures. You will see, in plain words, whether the expansion pays. A blank stays blank."}
          </p>
          <p className="ob-note">A quick check. Not a valuation, and not signed advice.</p>
        </div>
      </div>
    </article>
  );
}

function Ethics() {
  return (
    <section className="ob-method" id="ethics">
      <p className="ob-kicker">How I handle your numbers</p>
      <h2>Your data stays yours.</h2>
      <article className="ob-glass ob-pad ob-measure-wide">
        <p>
          You send only what the decision needs. I do not ask for full books on the first call.
          I check and sign off on everything before it reaches you. Your data is never used to train AI models. It is
          never a public case study unless you agree in writing. An NDA can be signed on request.
        </p>
        <p className="ob-note">
          Full notice: <Link to="/privacy">Privacy</Link>.
        </p>
      </article>
    </section>
  );
}

const FAQ = [
  {
    q: "Do you need my books for the call?",
    a: "No. Bring the decision and any figures you already trust. Books come later, only if we agree to work.",
  },
  {
    q: "What if the answer is stop?",
    a: "Then the Decision Contract did its job. A clear stop is worth more than a polite maybe.",
  },
  {
    q: "Do you use AI?",
    a: "Yes, AI helps with the first draft. I check every number myself and sign off before you get anything.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. Full refund if you cancel before work starts. After that, if you don't get a clear go, wait, or stop with the numbers behind it, I keep working at no extra charge.",
  },
  {
    q: "What is not included?",
    a: "Running the test, implementation, lender packages, and legal, tax, or accounting advice. The cost of the test itself is yours. Each plan lists what is left out.",
  },
  {
    q: "When will I get my report?",
    a: "The delivery date is set in writing before work starts. For the Focused plan, that is usually about 3 weeks out.",
  },
  {
    q: "Do you have any conflicts of interest?",
    a: "No. My fee is fixed before work starts and is the same whether the answer is go, wait, or stop. I take no commissions or referral fees from lenders, landlords, or vendors.",
  },
  {
    q: "What happens after the decision?",
    a: "With Decision and test, we check in every two weeks during the test. With the Full plan, we check in monthly during the rollout. Both are part of the fixed fee, with no retainer. Your Focused fee counts toward Decision and test if you upgrade within 60 days.",
  },
  {
    q: "Do you take every decision?",
    a: "No. I take one decision at a time. If I cannot help, I say so on the call.",
  },
];

function Faq() {
  return (
    <section className="ob-method" id="faq">
      <p className="ob-kicker">Before you request a consultation</p>
      <h2>Short answers.</h2>
      <div className="ob-faq">
        {FAQ.map((item) => (
          <details key={item.q} className="ob-glass ob-pad">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Close({ armed, onReady }: { armed: boolean; onReady: () => void }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const kind: DecisionKind = "contract";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const decision = String(data.get("decision") || "").trim();
    const website = String(data.get("website") || "").trim();
    const decisionSize = String(data.get("decisionSize") || "").trim();
    const revenue = String(data.get("revenue") || "").trim();
    if (!name || !email || decision.length < 12 || !decisionSize || !revenue) {
      setError("Name, email, a one-sentence decision, the size of the decision and yearly revenue are required.");
      return;
    }
    setBusy(true);
    try {
      const result = await sendInquiry({
        data: {
          name,
          email,
          company: "",
          region: "",
          decision,
          kind,
          website,
          decisionSize,
          revenue,
        },
      });
      await relayInquiry(result.relay);
      setSent(true);
      onReady();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The message did not send.";
      setError(message);
      // Fallback: open mail if the hosted inbox is not ready
      if (/activat|did not send|Write directly/i.test(message)) {
        const body = [`Name: ${name}`, `Email: ${email}`, `Decision: ${decision}`, `Size of the decision: ${decisionSize}`, `Company yearly revenue: ${revenue}`].join("\n");
        window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent("Consultation request: a decision call")}&body=${encodeURIComponent(body)}`;
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="ob-close" id="book">
      <p className="ob-quiet">A named person. A written result. A direct line.</p>
      <div className={`ob-glass ob-brief ${armed ? "is-building" : ""}`}>
        <p className="ob-kicker">Request a private consultation</p>
        <Scramble text="You tell me the decision. I tell you which number decides it." play={armed} />
        <p className="ob-lead">
          About 40 seconds. No slides. Nothing is held until I confirm.{" "}
          <Link to="/privacy">Privacy</Link>.
        </p>
        <p className="ob-obj">Do you need my books? Not for the call.</p>
        <form onSubmit={onSubmit} noValidate>
          <input
            className="ob-hp"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Work email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            The decision, in one sentence
            <textarea name="decision" required rows={3} minLength={12} placeholder="e.g. Should we open a second site this year?" />
          </label>
          <div className="ob-form-row">
            <label>
              Size of the decision (in your currency)
              <select name="decisionSize" required defaultValue="">
                <option value="" disabled>Choose one</option>
                <option>Under 10k</option>
                <option>10k–50k</option>
                <option>50k–250k</option>
                <option>250k+</option>
              </select>
            </label>
            <label>
              Company yearly revenue (in your currency)
              <select name="revenue" required defaultValue="">
                <option value="" disabled>Choose one</option>
                <option>Under 250k</option>
                <option>250k–1M</option>
                <option>1M–10M</option>
                <option>10M+</option>
              </select>
            </label>
          </div>
          <button type="submit" disabled={busy}>
            {busy ? "Sending…" : "Request the call"}
          </button>
        </form>
        <ol className="ob-after">
          <li><b>1</b> I reply within one working day to confirm a time.</li>
          <li><b>2</b> At the consultation: you describe the decision; I name the number that decides it.</li>
          <li><b>3</b> If a Decision Contract would help, you get a written scope and a plan. If not, I say so.</li>
        </ol>
        {error && <p className="ob-note ob-error">{error}</p>}
        {sent && (
          <p className="ob-note">
            Request received. I will write back to confirm a window. If nothing arrives, email {MAIL}.
          </p>
        )}
      </div>
      <div className="ob-foot">
        <span>AYAM Strategies</span>
        <span className="ob-foot-links">
          <a href={`mailto:${MAIL}`}>{MAIL}</a>
          <a href={`mailto:${MAIL_ALT}`}>{MAIL_ALT}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <Link to="/privacy">Privacy</Link>
        </span>
      </div>
    </footer>
  );
}

function Scramble({ text, play }: { text: string; play: boolean }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!play) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(text);
      return;
    }
    const glyphs = "01AXY7";
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      setShown(
        text
          .split("")
          .map((character, index) => {
            if (character === " ") return " ";
            return frame > index + 6 ? character : glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join(""),
      );
      if (frame > text.length + 10) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [play, text]);
  return <h2>{shown}</h2>;
}

type DeskAudio = ReturnType<typeof useDeskAudio>;

function useDeskAudio() {
  const ctx = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const last = useRef(0);
  onRef.current = on;

  function context() {
    if (!onRef.current) return null;
    if (!ctx.current) ctx.current = new AudioContext();
    if (ctx.current.state === "suspended") void ctx.current.resume();
    return ctx.current;
  }

  function tone(frequency: number, duration: number, gainValue: number) {
    const audio = context();
    if (!audio) return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  return {
    on,
    toggle: () => {
      setOn((value) => !value);
    },
    hum: () => {
      const now = performance.now();
      if (now - last.current < 700) return;
      last.current = now;
      tone(92, 0.28, 0.015);
    },
    chime: () => {
      tone(523, 0.18, 0.02);
      window.setTimeout(() => tone(784, 0.22, 0.016), 90);
    },
  };
}
