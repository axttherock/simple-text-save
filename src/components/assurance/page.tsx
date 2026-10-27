import { useI18nStart } from "@/lib/i18n/use";
import { SampleReport } from "./sample-report";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CaseStudies } from "@/components/obsidian/cases";
import { relayInquiry, sendInquiry } from "@/lib/send-inquiry";
import type { DecisionKind } from "@/lib/brief";
import { RegionPicker, OPEN_REGION_EVENT } from "@/components/region-picker";
import { getEntry, onEntry } from "@/lib/i18n/runtime";
import { AsMark } from "@/components/assurance/as-mark";
import { OFFER_END, offerActive } from "@/lib/offer";
import { StructuredData } from "@/components/assurance/structured-data";
import { MysteryGift } from "@/components/assurance/mystery-gift";
import { COUNTRIES, DEFAULT_COUNTRY, findCountry, type CountryPrice } from "@/lib/country-pricing";

const MAIL = "axtsam30@gmail.com";
const MAIL_ALT = "akshatsinghchauhan38@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";
const DISCLAIMER =
  "AYAM Strategies provides business decision analysis only. It is not legal, tax, accounting, or investment advice, and it is not an audit or a formal financial review. Final decisions stay with you.";

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // Offset for the sticky header so the section title stays visible.
  const head = document.querySelector<HTMLElement>(".a-head");
  const offset = (head?.offsetHeight ?? 0) + 12;
  const top = id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduced() ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function goBook() {
  goTo("book");
}

function useAnchorScroll() {
  useEffect(() => {
    // Glide to any in-page target: "#id" links and "/#id" links while already on this page.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      e.stopPropagation();
      goTo(id);
    };
    document.addEventListener("click", onClick, true);
    if (location.hash.length > 1) window.setTimeout(() => goTo(location.hash.slice(1)), 60);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}

function useReveal() {
  useEffect(() => {
    if (reduced() || typeof IntersectionObserver === "undefined") return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("#main > section:not(.a-hero), #main > footer"));
    const vh = window.innerHeight;
    const pending = nodes.filter((n) => n.getBoundingClientRect().top > vh);
    pending.forEach((n) => n.classList.add("a-reveal"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    pending.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

function useCountry() {
  const [code, setCode] = useState(DEFAULT_COUNTRY);
  useEffect(() => {
    setCode(getEntry().country);
    return onEntry((e) => setCode(e.country));
  }, []);
  const country = findCountry(code) ?? COUNTRIES[0];
  return { country, source: "picker" };
}

export function AssurancePage() {
  useI18nStart();
  const { country, source } = useCountry();
  useAnchorScroll();
  useReveal();
  return (
    <div className="a-root">
      <StructuredData faq={FAQ} />
      <div className="a-watermark" aria-hidden="true">
        <AsMark className="a-watermark-mark" />
      </div>
      <a className="a-skip" href="#main">Skip to content</a>
      <header className="a-head">
        <div className="a-wrap a-head-in">
          <div className="a-head-l">
            <a className="a-logo" href="#top" aria-label="AYAM Strategies, home" data-no-i18n>
              <AsMark />
              <span className="a-logo-word">AYAM<small>Strategies</small></span>
              <span className="a-tagline">It&apos;s Within You</span>
            </a>
            <RegionPicker />
          </div>
          <nav className="a-nav" aria-label="Primary">
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#sample-report">Sample report</a>
            <a href="#faq">FAQ</a>
          </nav>
          <button type="button" className="a-btn a-btn-sm" onClick={goBook}>
            <span className="a-long">Request a private consultation</span>
            <span className="a-short">Request a consultation</span>
          </button>
        </div>
      </header>
      <main id="main">
        <Hero country={country} />
        <Reviews />
        <WhoChecks />
        <Why country={country} />
        <How />
        <Pricing country={country} source={source} />
        <Proof />
        <SampleReport />
        <CaseStudies />
        <About />
        <Faq />
        <Book />
      </main>
    </div>
  );
}

type Tag = "v" | "e" | "u";
type ExRow = { label: string; value: string; tag: Tag; note: string };
type Example = { q: string; rows: ExRow[]; stop: string; stopNote: string; answer: string };
const TAG_NAME: Record<Tag, string> = { v: "Verified", e: "Estimate", u: "Unknown" };

const EXAMPLES: Example[] = [
  {
    q: "Should I open a second location?",
    rows: [
      { label: "Monthly rent", value: "4,200 / month", tag: "v", note: "Confirmed from the lease." },
      { label: "Break-even month", value: "Month 9", tag: "e", note: "The month the new place starts paying for itself. This is our best guess." },
      { label: "Local demand", value: "—", tag: "u", note: "Not proven yet, so we test it first." },
    ],
    stop: "Under 60 customers by week 8",
    stopNote: "If fewer than 60 customers by week 8, stop and save your money.",
    answer: "Answer: Go, but start with a small test.",
  },
  {
    q: "Should I raise my prices by 8%?",
    rows: [
      { label: "Supplier costs", value: "Up 11% this year", tag: "v", note: "Checked against your last 12 months of invoices." },
      { label: "Customers who may leave", value: "About 1 in 20", tag: "e", note: "Our best guess from your past price changes." },
      { label: "Profit per sale", value: "Up about 6%", tag: "e", note: "What you keep after costs, even if a few customers leave." },
    ],
    stop: "Repeat orders fall by more than 10%",
    stopNote: "If repeat orders drop by more than 10% in 6 weeks, roll part of the increase back.",
    answer: "Answer: Go. Raise prices in two steps.",
  },
  {
    q: "Should I hire another full-time person?",
    rows: [
      { label: "Owner overtime", value: "15 hours / week", tag: "v", note: "Counted from your own time records." },
      { label: "Yearly cost of the hire", value: "48,000", tag: "v", note: "Pay plus taxes and benefits, from real quotes." },
      { label: "Extra sales they bring", value: "—", tag: "u", note: "Not known yet. A part-time trial will show it." },
    ],
    stop: "Trial does not cover its cost by month 3",
    stopNote: "If the part-time trial does not pay for itself in 3 months, do not hire full time.",
    answer: "Answer: Wait. Try part-time help first.",
  },
  {
    q: "Should I switch to a new supplier because of import costs?",
    rows: [
      { label: "Current price rise", value: "Up 18%", tag: "v", note: "Taken from your supplier's latest price list." },
      { label: "New supplier's price", value: "9% cheaper", tag: "e", note: "From one written quote, before shipping changes." },
      { label: "Quality and on-time delivery", value: "—", tag: "u", note: "Not proven yet. A small trial order will tell us." },
    ],
    stop: "More than 1 late or faulty order in the trial",
    stopNote: "If the trial order arrives late or faulty more than once, stay with your current supplier.",
    answer: "Answer: Wait. Place one small trial order first.",
  },
  {
    q: "Should I take a loan to buy new equipment?",
    rows: [
      { label: "Loan payment", value: "2,900 / month", tag: "v", note: "From the lender's written offer at today's rate." },
      { label: "Monthly savings", value: "1,700 / month", tag: "e", note: "Lower running costs and less waste. Our best guess." },
      { label: "Cash in a slow month", value: "Short by 1,200", tag: "e", note: "In your slowest month, the payment would leave you short." },
    ],
    stop: "Savings must cover the payment",
    stopNote: "If savings cannot cover the monthly payment, do not sign up for the loan.",
    answer: "Answer: Stop. Not at this loan size.",
  },
];

function ExampleCards() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = EXAMPLES.length;
  useEffect(() => {
    if (paused || reduced()) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 7000);
    return () => window.clearInterval(t);
  }, [paused, n]);
  const go = (k: number) => setI(((k % n) + n) % n);
  return (
    <aside
      className="a-ledger"
      aria-roledescription="carousel"
      aria-label="Example decisions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        const step = document.documentElement.dir === "rtl" ? -1 : 1;
        if (e.key === "ArrowRight") { e.preventDefault(); go(i + step); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(i - step); }
      }}
    >
      <div className="a-ex-top">
        <p className="a-ledger-h"><span data-no-i18n>{i + 1} / {n}</span></p>
        <div className="a-ex-arrows">
          <button type="button" aria-label="Previous example" onClick={() => go(i - 1)}>&#8249;</button>
          <button type="button" aria-label="Next example" onClick={() => go(i + 1)}>&#8250;</button>
        </div>
      </div>
      <div className="a-ex-stack">
        {EXAMPLES.map((ex, k) => (
          <div
            className={`a-ex-slide${k === i ? " is-on" : ""}`}
            key={k}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={k === i ? undefined : true}
            inert={k === i ? undefined : true}
            aria-live={k === i && paused ? "polite" : "off"}
          >
            <p className="a-ledger-key">
              <span><em className="t-v">Verified</em> checked</span>
              <span aria-hidden="true">·</span>
              <span><em className="t-e">Estimate</em> best guess</span>
              <span aria-hidden="true">·</span>
              <span><em className="t-u">Unknown</em> needs testing</span>
            </p>
            <dl>
              {ex.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd><span className="a-num">{r.value}</span><em className={`t-${r.tag}`}>{TAG_NAME[r.tag]}</em></dd>
                  <p className="a-ledger-x">{r.note}</p>
                </div>
              ))}
              <div><dt>Stop rule</dt><dd><span className="a-num">{ex.stop}</span></dd><p className="a-ledger-x">{ex.stopNote}</p></div>
            </dl>
            <p className="a-sig">{ex.answer}<span>Reviewed by Akshat</span></p>
          </div>
        ))}
      </div>
      <div className="a-ex-dots" role="group" aria-label="Choose an example">
        {EXAMPLES.map((e, k) => (
          <button key={k} type="button" className={k === i ? "is-on" : ""} aria-label={`Example ${k + 1}: ${e.q}`} aria-current={k === i ? "true" : undefined} onClick={() => go(k)} />
        ))}
      </div>
      <p className="a-ledger-note">Illustrative figures, not a client.</p>
    </aside>
  );
}

function Hero({ country }: { country: CountryPrice }) {
  return (
    <section className="a-hero" id="top">
      <div className="a-wrap a-hero-grid">
        <div>
          <p className="a-eyebrow">Business consulting for owner-led businesses</p>
          <h1>
            Grow your business with{" "}
            <em>clear advice.</em>
          </h1>
          <p className="a-lede">
            I&apos;m a business consultant. Before you spend on a lease, a loan, a key hire or a new location, I check
            the numbers and tell you in writing whether to go, wait or stop.
          </p>
          <p className="a-body">
            For a fixed fee, by a date we agree up front, you get a written go, wait, or stop. Every number is labeled
            Verified, Estimate, or Unknown. You also get the conditions that would prove the call wrong, and a small test
            if the answer is &ldquo;not yet.&rdquo; I&apos;m paid the same whatever the answer, and I take no
            commissions. I come back at 90 days to score the call with you.
          </p>
          <div className="a-actions">
            <button type="button" className="a-btn" onClick={goBook}>Request a private consultation</button>
            <a className="a-btn a-btn-ghost" href="#pricing">See fixed prices</a>
          </div>
          {offerActive() && (
            <p className="a-tease">
              {`Through ${OFFER_END}: your first Decision Report`} <s>{country.anchor}</s> <strong>complimentary</strong>.
            </p>
          )}
        </div>
        <ExampleCards />
      </div>
    </section>
  );
}

const REVIEWS = [
  ["Lease", "Rent, term, and fit-out against the sales the site must make."],
  ["Loan", "Whether the business can carry the payments in a slow month."],
  ["Key hire", "The revenue a hire must bring in, and by when."],
  ["Expansion", "A second site, a new line, or a new market, tested small first."],
  ["Big purchase", "Equipment or software, and how fast it pays back."],
  ["Pricing change", "What happens to volume and margin if you raise or cut prices."],
];

function Reviews() {
  return (
    <section className="a-sec a-sec-tight" aria-labelledby="reviews-h">
      <div className="a-wrap">
        <p className="a-eyebrow" id="reviews-h">What I review</p>
        <ul className="a-reviews">
          {REVIEWS.map(([t, d]) => (
            <li key={t}><b>{t}</b><span>{d}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WhoChecks() {
  return (
    <section className="a-sec" aria-labelledby="who-h">
      <div className="a-wrap a-split">
        <div>
          <p className="a-eyebrow">Who checks what</p>
          <h2 id="who-h">Your business consultant for big decisions.</h2>
        </div>
        <table className="a-table">
          <thead>
            <tr><th scope="col">Who</th><th scope="col">What they check</th></tr>
          </thead>
          <tbody>
                        <tr><th scope="row">Your accountant</th><td>Tax, the books, and how the deal is recorded.</td></tr>
            <tr className="is-us"><th scope="row">AYAM</th><td>Whether the decision itself makes sense: the numbers, the risks, a small test, and a written stop rule.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

type StatRow = [string, string, string, number];
type StatSource = { text: string; url?: string; domain?: string };

function getRegionalMarketStats(country: CountryPrice): {
  stats: StatRow[];
  sources: StatSource[];
} {
  // Stat 1: Global audit across firms
  const stat1: StatRow = [
    "97%",
    "Advisory firms in my review of 31 that offer no small test before the big spend",
    "AYAM: Review + Test and Assured Rollout include a small test with its own budget and stop rule.",
    1,
  ];
  const source1: StatSource = {
    text: "AYAM review of the published pricing and service pages of 31 advisory firms in 10 countries, October 2026 (30 of 31).",
  };

  // Stat 3: Plain language / clarity gap
  const stat3: StatRow = [
    "22%",
    "Small business owners surveyed who said consultants’ advice was too complicated to act on",
    "AYAM: a 2-3 page report in plain words that ends with go, wait, or stop.",
    3,
  ];
  const source3: StatSource = {
    text: "Zeqr survey of small businesses, reported by Business Matters: 22% said external consulting advice was too complicated.",
    url: "https://bmmagazine.co.uk/news/small-businesses-spend-over-60-billion-year-accessing-expert-consultants/",
    domain: "bmmagazine.co.uk",
  };

  // Stat 2: Region-specific sourced market challenge
  let stat2: StatRow;
  let source2: StatSource;

  switch (country.code) {
    case "CN":
      stat2 = [
        "78%",
        "Small private enterprises in China that face cash-flow stress from channel price wars and supplier payment delays",
        "AYAM: models worst-case supply-chain payment lags and slow-season cash ceilings before capital is committed.",
        2,
      ];
      source2 = {
        text: "China Association of Small and Medium Enterprises (CASME) SME Report: 78% of private operators identify cash flow delays and channel price compression as primary survival risks.",
        url: "https://www.casme.org.cn",
        domain: "casme.org.cn",
      };
      break;

    case "JP":
      stat2 = [
        "65%",
        "Japanese small businesses that report difficulty evaluating capital outlays and succession costs amid currency swings",
        "AYAM: debt-service coverage testing and asset-liability matching before you sign lease renewals or loan debt.",
        2,
      ];
      source2 = {
        text: "Japan METI (Ministry of Economy, Trade and Industry) SME White Paper: over 65% of small business owners struggle with succession cost planning and evaluating major capital investments.",
        url: "https://www.meti.go.jp",
        domain: "meti.go.jp",
      };
      break;

    case "KR":
      stat2 = [
        "70%",
        "South Korean self-employed businesses that face debt-servicing strain during rate swings, with under 15% having access to scenario testing",
        "AYAM: break-even hurdle rates and worst-case cash buffers before you sign expansion commitments.",
        2,
      ];
      source2 = {
        text: "Bank of Korea and Korea Development Institute (KDI) SME Financial Stability Review: 70% of self-employed operators face debt-servicing vulnerability.",
        url: "https://www.kdi.re.kr",
        domain: "kdi.re.kr",
      };
      break;

    case "DE":
    case "AT":
      stat2 = [
        "46%",
        "German SMEs that delay modernization investments due to uncertain payback timelines and an absence of unbundled second opinions",
        "AYAM: objective hurdle-rate ROI and opportunity-cost diagnostics in plain words without multi-month retainers.",
        2,
      ];
      source2 = {
        text: "KfW Research SME Panel & DIHK Economic Survey: 46% of German SMEs delay key investments due to uncertain payback timelines and lack of affordable advisory second opinions.",
        url: "https://www.kfw.de",
        domain: "kfw.de",
      };
      break;

    case "CH":
      stat2 = [
        "73%",
        "Swiss SMEs facing advisory rates from CHF 450/hr where client concentration threatens solvency during currency shifts",
        "AYAM: calculates your exact Pareto single-client concentration risk and safety reserve threshold.",
        2,
      ];
      source2 = {
        text: "State Secretariat for Economic Affairs (SECO) Swiss SME Survey & Credit Suisse SME Review: Swiss small enterprises face high single-client and supplier concentration risks during franc spikes.",
        url: "https://www.seco.admin.ch",
        domain: "seco.admin.ch",
      };
      break;

    case "GB":
      stat2 = [
        "54%",
        "UK small enterprises whose confidence is negatively impacted by late payments and rigid debt servicing costs",
        "AYAM: tests loan affordability against your worst operational weeks before you enter lending agreements.",
        2,
      ];
      source2 = {
        text: "Federation of Small Businesses (FSB) Small Business Index: 54% of British small enterprises cite late payments and debt servicing costs as key operational hazards.",
        url: "https://www.fsb.org.uk",
        domain: "fsb.org.uk",
      };
      break;

    case "AU":
    case "NZ":
      stat2 = [
        "48%",
        "Australian and New Zealand small businesses that face cash-flow squeezes driven by 30+ day payment terms from large clients",
        "AYAM: models true asset lifespan matching and slowest-month debt repayment resilience.",
        2,
      ];
      source2 = {
        text: "Australian Small Business and Family Enterprise Ombudsman (ASBFEO) Survey: 48% of businesses face cash-flow squeezes driven by extended payment terms.",
        url: "https://www.asbfeo.gov.au",
        domain: "asbfeo.gov.au",
      };
      break;

    case "FR":
    case "BE":
      stat2 = [
        "51%",
        "French and Belgian SME directors who report strategy consulting fees are out of reach for independent operators",
        "AYAM: deliverable decision memorandums with verified, estimate, and unknown figures.",
        2,
      ];
      source2 = {
        text: "Banque de France & CPME SME Survey: over half of independent enterprise operators report high advisory fees leave them without structured second opinions.",
        url: "https://www.cpme.fr",
        domain: "cpme.fr",
      };
      break;

    case "SG":
    case "HK":
    case "TW":
      stat2 = [
        "43%",
        "Asian SME operators who struggle to measure bottom-line payback from major technology, lease, and headcount commitments",
        "AYAM: rigorous hurdle-rate ROI and payback analysis, stripping vendor optimism before contracts are signed.",
        2,
      ];
      source2 = {
        text: "Enterprise Singapore SME Development Survey: 43% of firms struggle to verify bottom-line returns on capital allocation.",
        url: "https://www.enterprisesg.gov.sg",
        domain: "enterprisesg.gov.sg",
      };
      break;

    case "US":
    default:
      stat2 = [
        "23%",
        "US clients who say management consulting firms charge more in fees than they add in value",
        "AYAM: one fixed fee, agreed up front, the same whatever the answer.",
        2,
      ];
      source2 = {
        text: "Source Global Research, “Measuring value”: 23% of US clients think management consulting firms charge more in fees than they add in value.",
        url: "https://sourceglobalresearch.com/market-update/measuring-value",
        domain: "sourceglobalresearch.com",
      };
      break;
  }

  return {
    stats: [stat1, stat2, stat3],
    sources: [source1, source2, source3],
  };
}

const USPS = [
  ["Test small before the big spend", "Review + Test and Assured Rollout include a small test with its own budget, timeline, and success numbers."],
  ["Every number is labeled", "Every figure in every plan is marked Verified, Estimate, or Unknown."],
  ["A written stop rule", "Review + Test and Assured Rollout include written stop and change-course points. Assured Rollout sets a threshold for each stage."],
  ["One exact price", "One fixed fee per plan, agreed up front. No ranges, no hourly billing."],
  ["The same fee whatever the answer", "The fee is fixed before work starts. I take no commissions or referral fees from lenders, landlords, or vendors."],
  ["Help after the decision, without a retainer", "Check-ins during the test and the rollout are part of the fixed fee."],
  ["A short answer in plain English", "The Review report is 2-3 pages and ends with go, wait, or stop."],
];

function Why({ country }: { country: CountryPrice }) {
  const { stats, sources } = getRegionalMarketStats(country);

  return (
    <section className="a-sec a-sec-alt" id="why" aria-labelledby="why-h">
      <div className="a-wrap">
        <div className="a-stats">
          <p className="a-eyebrow">What the research says</p>
          <h2 id="why-h">What most advisory firms leave out.</h2>
          <p className="a-body">
            I reviewed the published pricing and service pages of 31 advisory firms across 10 countries
            {country.name && country.code !== "US" ? ` and local SME benchmarks for ${country.name}` : ""}.
          </p>
          <ul className="a-stat-row">
            {stats.map(([n, c, us, ref]) => (
              <li key={c}><b data-no-i18n>{n}<sup>{ref}</sup></b><span>{c}</span><em className="a-stat-us">{us}</em></li>
            ))}
          </ul>
          <p className="a-stats-close">Every one of these is included at AYAM, up front.</p>
          <details className="a-sources">
            <summary>Sources</summary>
            <ol>
              {sources.map((src, idx) => (
                <li key={idx}>
                  <span>{src.text}</span>
                  {src.url && (
                    <>{" "}<a href={src.url} target="_blank" rel="noopener" data-no-i18n>{src.domain ?? "source"}</a></>
                  )}
                </li>
              ))}
            </ol>
          </details>
        </div>
        <p className="a-eyebrow a-mt">Why AYAM is different</p>
        <ol className="a-usps">
          {USPS.map(([t, p], i) => (
            <li key={t}>
              <span className="a-num">{String(i + 1).padStart(2, "0")}</span>
              <div><h3>{t}</h3><p>{p}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STEPS = [
  ["01", "Frame one decision", "Name the commitment you are about to sign. Your fee and delivery date are set in writing."],
  ["02", "Label every number", "Each figure is marked Verified, Estimate, or Unknown. If we don't know a number, we say so."],
  ["03", "Check, then sign off", "AI helps with drafts and checks. I verify every number myself and sign off before anything goes to you."],
  ["04", "Test, stop rule, follow-up", "A written go, wait, or stop, a small test if the answer is \u201cnot yet,\u201d and a 90-day follow-up to score the call."],
];

function How() {
  return (
    <section className="a-sec" id="how" aria-labelledby="how-h">
      <div className="a-wrap">
        <p className="a-eyebrow">How it works</p>
        <h2 id="how-h">Four clear steps.</h2>
        <ol className="a-steps">
          {STEPS.map(([n, t, b]) => (
            <li key={n}><span className="a-num">{n}</span><h3>{t}</h3><p>{b}</p></li>
          ))}
        </ol>
        <p className="a-links">
          <a href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener">Sample Decision Report (PDF)</a>
          <a href="/AYAM-Sample-Decision-Plan.pdf" target="_blank" rel="noopener">Sample Decision Plan (PDF)</a>
        </p>
      </div>
    </section>
  );
}

type Plan = {
  id: string;
  name: string;
  key: "review" | "reviewTest" | "rollout";
  body: string;
  time: string;
  terms: string;
  gets: string[];
  gaps: [string, string][];
  provide: string;
  receive: string;
  excludes: string;
};

const PLANS: Plan[] = [
  {
    id: "I",
    name: "Review",
    key: "review",
    body: "One decision, checked on paper: the numbers, the risks, and a clear go, wait, or stop.",
    time: "Usually about 3 weeks, on a date set in writing.",
    terms: "50% to start, 50% when the report is delivered.",
    gets: [
      "A scoping call to frame your one decision",
      "Every number labeled Verified, Estimate, or Unknown",
      "A base case and a downside case",
      "The case against: the strongest reasons not to go ahead",
      "A 2-3 page go, wait, or stop report plus the Excel model",
      "A results call and two rounds of review",
      "A 90-day follow-up call to score the decision",
      "Reviewed and approved by me",
    ],
    gaps: [
      ["Every number is labeled.", "Most firms hand you projections without saying which numbers are solid."],
      ["A short answer in plain English.", "Most firms deliver a long report or slide deck. You get 2-3 pages you can read in ten minutes."],
      ["A set delivery date.", "Most firms say the timeline is custom. Here, the date is set in writing before work starts."],
      ["One exact price.", "Most firms show a range or a starting price. Here, one fixed fee with no hourly billing."],
    ],
    provide: "The decision you are weighing and the figures you already trust. Full books are not needed.",
    receive: "A 2-3 page Decision Report, personally reviewed by me, the Excel model, a results call, and a 90-day follow-up.",
    excludes: "Running the test, implementation, lender packages, and legal, tax, or accounting advice.",
  },
  {
    id: "II",
    name: "Review + Test",
    key: "reviewTest",
    body: "Everything in Review, plus one small test before the big spend.",
    time: "Usually about 90 days, including the test.",
    terms: "50% to start, 50% when the test plan is delivered.",
    gets: [
      "Everything in Review",
      "One small test design: budget, length, and the numbers that count as success",
      "Written points for stopping or changing course",
      "Six check-ins, one every two weeks",
      "Email replies within 2 business days",
      "An end-of-test update",
    ],
    gaps: [
      ["Test it small before you spend big.", "Most firms stop at a report. Here, the test has its own budget, timeline, and success numbers."],
      ["A written stop rule.", "Most firms never say when to pull back. You get written points for when to stop or change course."],
      ["Check-ins during the test.", "Most firms end the work at delivery. Here, we check in every two weeks."],
      ["The answer doesn't change the fee.", "The fee is the same whether the answer is go, wait, or stop."],
    ],
    provide: "Your figures, plus the results of the small test as you run it.",
    receive: "The Decision Report and model, a written test plan with stop points, and an end-of-test update.",
    excludes: "The cost of the test itself, running the test, managing staff or vendors, implementation, and legal or tax advice.",
  },
  {
    id: "III",
    name: "Assured Rollout",
    key: "rollout",
    body: "Everything in Review + Test, plus a staged rollout written out step by step.",
    time: "Timeline agreed on the first consultation.",
    terms: "40% to start, 30% at the midpoint review, 30% when the final plan is delivered.",
    gets: [
      "Everything in Review + Test",
      "A staged rollout with a threshold for each stage",
      "A one-page summary for lenders or partners",
      "Up to three scenarios",
      "Monthly check-ins during the rollout",
      "A one-page Decision Plan: what we agreed, the numbers that matter, and when to stop",
    ],
    gaps: [
      ["A summary for your lender, included.", "Most firms leave this out or charge extra for it."],
      ["A threshold for each stage.", "You commit money one stage at a time, only after the previous stage hits its number."],
      ["Monthly check-ins during rollout.", "Most firms leave after the report or move you onto a retainer. Here, they are part of the fixed fee."],
      ["A one-page Decision Plan.", "It records what we agreed, the numbers that matter, and when to stop. I review and approve it myself."],
    ],
    provide: "Your figures and test results at each stage of the rollout.",
    receive: "A staged rollout plan with thresholds, a summary page for lenders or partners, and a one-page Decision Plan.",
    excludes: "Running the test, implementation, raising money, promising results, and legal or tax advice. Multi-site or heavy-data projects are quoted separately.",
  },
];

function Pricing({
  country,
  source,
}: {
  country: CountryPrice;
  source: string;
}) {
  return (
    <section className="a-sec" id="pricing" aria-labelledby="pricing-h">
      <div className="a-wrap">
        {offerActive() && (
          <div className="a-offer" id="offer">
            <p className="a-eyebrow">Introductory offer · through {OFFER_END}</p>
            <p className="a-offer-title">Your first Decision Report</p>
            <p className="a-offer-price">
              <s>{country.anchor}</s> <strong>Complimentary</strong>
            </p>
            <p className="a-body">
              For a limited time, your first Decision Report is complimentary. One decision, your numbers, and a clear go,
              wait, or stop. No card needed.
            </p>
            <p className="a-small">A shorter version of the Review plan below: one decision, a brief written answer.</p>
            <button type="button" className="a-btn" onClick={goBook}>Request a private consultation</button>
            <p className="a-small">One complimentary report per business. Paid engagements are optional afterward.</p>
          </div>
        )}

        <div className="a-price-head">
          <div>
            <p className="a-eyebrow">Fixed fees · agreed up front</p>
            <h2 id="pricing-h">Smart business advice before you spend.</h2>
            <p className="a-body">One fixed fee, agreed before work starts. No hourly billing.</p>
          </div>
          <div className="a-country">
            <p className="a-small a-country-now">
              <span>Prices shown for</span> <span aria-hidden="true">{country.flag}</span> <b data-no-i18n>{country.name}</b> <code data-no-i18n>{country.currency}</code> ·{" "}
              <button type="button" className="a-linkbtn" onClick={() => window.dispatchEvent(new Event(OPEN_REGION_EVENT))}>change</button>
            </p>
            <p className="a-small">
                            {country.tax}
            </p>
          </div>
        </div>

        <div className="a-plans">
          {PLANS.map((plan) => (
            <article key={plan.id} className={`a-plan${plan.id === "I" ? " is-first" : ""}`}>
              <p className="a-num a-plan-n">Plan {plan.id}</p>
              <h3>{plan.name}</h3>
              <p className="a-price">
                {country[plan.key]}
                <small>{country.currency}</small>
              </p>
              <p>{plan.body}</p>
              <p className="a-small"><b>Timeline:</b> {plan.time}</p>
              <p className="a-small"><b>How you pay:</b> {plan.terms}</p>
              <details className="a-acc">
                <summary>What&apos;s included</summary>
                <ul className="a-list">
                  {plan.gets.map((g) => <li key={g}>{g}</li>)}
                </ul>
                <p className="a-acc-h">What you get here that&apos;s usually missing</p>
                <ul className="a-gaps">
                  {plan.gaps.map(([t, b]) => <li key={t}><b>{t}</b> {b}</li>)}
                </ul>
                <dl className="a-facts">
                  <dt>What you provide</dt><dd>{plan.provide}</dd>
                  <dt>What you receive</dt><dd>{plan.receive}</dd>
                  <dt>Not included</dt><dd>{plan.excludes}</dd>
                </dl>
              </details>
              {plan.id === "I" && <MysteryGift />}
            </article>
          ))}
        </div>

        <div className="a-price-notes">
          <p><b>Why this price:</b> <span data-no-i18n>{country.name}.</span> {country.why}</p>
          {country.dental && (
            <p><b>Dental and healthcare practices:</b> <span>Review</span> <span data-no-i18n>{country.dental}</span>. <span>Review + Test and Assured Rollout stay at the standard fees above.</span></p>
          )}
          <p><b>What affects the fee:</b> Fees are fixed for owner-led businesses. Larger enterprises or projects needing extensive data analysis are quoted separately after the first consultation, before any work begins.</p>
          <p><b>Upgrade credit:</b> Your Review fee counts toward Review + Test if you upgrade within 60 days.</p>
          <p><b>How you pay:</b> Bank transfer, PayPal, or card, invoiced in the currency shown. Nothing is due until we agree on the scope up front.</p>
        </div>

        <div className="a-promises">
          <div>
            <h3>No hidden interests</h3>
            <p>My fee is the same whether the answer is go, wait, or stop. I take no commissions or referral fees from lenders, landlords, or vendors.</p>
          </div>
          <div>
            <h3>My promise</h3>
            <p>If you don&apos;t get a clear go, wait, or stop with the numbers behind it, I keep working at no extra charge. Full refund if you cancel before work starts.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const SAMPLES = [
  {
    label: "A US seed-cracker brand",
    q: "Should a second production line fill, and does that reach a nine-figure sales goal?",
    finding:
      "Small packs earned about 2.7× more per ounce than the large club-store box. Same product, same oven. Filling both lines at today's mix looked like roughly double this year's sales: useful, but not the long goal on its own. The lever was price per ounce, not just more packs.",
    labels: [["Pack price gap", "Verified"], ["Two-line sales range", "Estimate"], ["Customer payment terms", "Unknown"]],
  },
  {
    label: "A Brazilian premium food brand",
    q: "Where should corporate gifting, new stores, and franchise partners start?",
    finding:
      "Year-end bonus pay in the country is large and lands heavily where the brand already sells, so gifting learns fast before Christmas, then feeds store and franchise maps. A scored shortlist of real companies came first; high-income districts at about 3× the city average ranked for stores.",
    labels: [["Bonus-pay calendar", "Verified"], ["District income multiple", "Estimate"], ["Margin per gift kit", "Unknown"]],
  },
];

const TAG: Record<string, string> = { Verified: "t-v", Estimate: "t-e", Unknown: "t-u" };

function Proof() {
  return (
    <section className="a-sec a-sec-alt" id="proof" aria-labelledby="proof-h">
      <div className="a-wrap">
        <p className="a-eyebrow">Sample analyses</p>
        <h2 id="proof-h">Proof you can check.</h2>
        <p className="a-body">
          Sample analyses built from public data, to show the method. Names removed. These are not past clients. Every
          claim is labeled, and each ends with a short, plain answer.
        </p>
        <div className="a-samples">
          {SAMPLES.map((s) => (
            <details key={s.label} className="a-acc a-card">
              <summary>
                <span className="a-small">Sample analysis</span>
                <b>{s.label}</b>
                <span>{s.q}</span>
              </summary>
              <p>{s.finding}</p>
              <ul className="a-tags">
                {s.labels.map(([n, t]) => (
                  <li key={n}><span>{n}</span><em className={TAG[t]}>{t}</em></li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="a-sec" id="founder" aria-labelledby="about-h">
      <div className="a-wrap a-about">
        <img src="/akshat-founder.webp" alt="Akshat Singh Chauhan" width={160} height={238} loading="lazy" />
        <div>
          <p className="a-eyebrow">Who reviews your report</p>
          <h2 id="about-h">Akshat Singh Chauhan, MBA</h2>
          <p className="a-body">
            Consultant and founder of AYAM Strategies. Every report is personally checked and approved by me. Your data is
            never used to train AI models and is never a public case study unless you agree in writing. An NDA can be
            signed on request.
          </p>
          <p className="a-links">
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn profile</a>
            <Link to="/privacy">How I handle your data</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  ["What does AYAM do?", "Business consulting for big decisions: an independent second opinion on a big commitment before you sign it: a lease, a loan, a key hire, an expansion, a large purchase, or a pricing change. You get a written go, wait, or stop with labeled numbers."],
  ["Is this legal, tax, or financial advice?", DISCLAIMER],
  ["Do you need my books for the call?", "No. Bring the decision and any figures you already trust. Books come later, only if we agree to work."],
  ["What if the answer is stop?", "Then the review did its job. A clear stop is worth more than a polite maybe."],
  ["Can I get a refund?", "Yes. Full refund if you cancel before work starts. After that, if you don't get a clear go, wait, or stop with the numbers behind it, I keep working at no extra charge."],
  ["What is not included?", "Running the test, implementation, lender packages, and legal, tax, or accounting advice. The cost of the test itself is yours. Each plan lists what is left out."],
  ["When will I get my report?", "The delivery date is agreed up front, before work starts. For the Review plan, that is usually about 3 weeks out."],
  ["Do you earn anything from the options you recommend?", "No. My fee is fixed before work starts and is the same whether the answer is go, wait, or stop. I take no commissions or referral fees from lenders, landlords, or vendors."],
  ["What happens after the decision?", "Every plan includes a 90-day follow-up to score the call. With Review + Test, we check in every two weeks during the test. With Assured Rollout, we check in monthly during the rollout. All of it is part of the fixed fee, with no retainer."],
  ["Which currency will I pay in?", "The currency shown for your country in the pricing section. Pick your country from the list if it was not detected correctly."],
  ["Do you use AI?", "Yes. AI helps with drafts and checks. I verify and approve every number myself before you get anything."],
];

function Faq() {
  return (
    <section className="a-sec" id="faq" aria-labelledby="faq-h">
      <div className="a-wrap a-split">
        <div>
          <p className="a-eyebrow">Questions</p>
          <h2 id="faq-h">Short answers.</h2>
        </div>
        <div className="a-faq">
          {FAQ.map(([q, a]) => (
            <details key={q} className="a-acc">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Book() {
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
        data: { name, email, company: "", region: "", decision, kind, website, decisionSize, revenue },
      });
      await relayInquiry(result.relay);
      setSent(true);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The message did not send.";
      setError(message);
      if (/activat|did not send|Write directly/i.test(message)) {
        const body = [`Name: ${name}`, `Email: ${email}`, `Decision: ${decision}`, `Size of the decision: ${decisionSize}`, `Company yearly revenue: ${revenue}`].join("\n");
        window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent("Consultation request: a decision call")}&body=${encodeURIComponent(body)}`;
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="a-book" id="book">
      <div className="a-wrap a-split">
        <div>
          <p className="a-eyebrow">Request a private consultation</p>
          <h2>Tell me the decision. I&apos;ll tell you which number decides it.</h2>
          <ol className="a-after">
            <li><span className="a-num">1</span> I reply within one working day to confirm a time.</li>
            <li><span className="a-num">2</span> At the consultation, you describe the decision and I name the number that decides it.</li>
            <li><span className="a-num">3</span> If a review would help, you get a written scope and a fixed fee. If not, I say so.</li>
          </ol>
        </div>
        <form className="a-form" onSubmit={onSubmit} noValidate>
          <input className="a-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label>Name<input name="name" required autoComplete="name" /></label>
          <label>Work email<input name="email" type="email" required autoComplete="email" /></label>
          <label>
            The decision, in one sentence
            <textarea name="decision" required rows={3} minLength={12} placeholder="e.g. Should we sign a 10-year lease on a second site?" />
          </label>
          <div className="a-form-row">
            <label>
              Decision size (your currency)
              <select name="decisionSize" required defaultValue="">
                <option value="" disabled>Choose one</option>
                <option>Under 10k</option>
                <option>10k–50k</option>
                <option>50k–250k</option>
                <option>250k+</option>
              </select>
            </label>
            <label>
              Yearly revenue (your currency)
              <select name="revenue" required defaultValue="">
                <option value="" disabled>Choose one</option>
                <option>Under 250k</option>
                <option>250k–1M</option>
                <option>1M–10M</option>
                <option>10M+</option>
              </select>
            </label>
          </div>
          <button type="submit" className="a-btn" disabled={busy}>{busy ? "Sending…" : "Request a private consultation"}</button>
          <p className="a-small">About 40 seconds. No slides. <Link to="/privacy">Privacy</Link>.</p>
          <p className="a-form-alt"><span>Prefer email? Send up to three decisions, one line each:</span> <a data-no-i18n href={`mailto:${MAIL}?subject=${encodeURIComponent("Consultation request: a decision call")}&body=${encodeURIComponent("Up to three decisions I am weighing:\n1.\n2.\n3.")}`}>{MAIL}</a></p>
          {error && <p className="a-small a-error" role="alert">{error}</p>}
          {sent && <p className="a-small a-ok" role="status">Request received. I will write back to confirm a time. If nothing arrives, email {MAIL}.</p>}
        </form>
      </div>
      <div className="a-wrap a-foot">
        <p className="a-disclaimer">{DISCLAIMER}</p>
        <p className="a-foot-links">
          <span>© 2026 AYAM Strategies</span>
          <a href={`mailto:${MAIL}`}>{MAIL}</a>
          <a href={`mailto:${MAIL_ALT}`}>{MAIL_ALT}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <Link to="/checklist">Free checklist: 10 things to fix before you sell</Link>
          <Link to="/privacy">Privacy</Link>
        </p>
      </div>
    </footer>
  );
}
