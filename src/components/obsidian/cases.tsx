import { useState } from "react";

type Case = {
  label: string;
  q: string;
  verified: string;
  estimate: string;
  assumption: string;
  unknown: string;
  test: string;
  change: string;
  outcome: "Go" | "Wait" | "Stop";
  why: string;
};

const MARKETS: { id: string; name: string; cases: Case[] }[] = [
  {
    id: "us",
    name: "US",
    cases: [
      {
        label: "A dental clinic",
        q: "Add a second hygienist chair, or extend opening hours?",
        verified: "Bookings and no-shows from the last 12 months, from the clinic's own system.",
        estimate: "Extra visits a second chair could take, from the waiting list.",
        assumption: "New chair and fit-out: $80,000.",
        unknown: "How many patients would come on evenings.",
        test: "Open two late evenings a week for 10 weeks before buying the chair.",
        change: "If evening slots are under half full by week 6, stop and keep one chair.",
        outcome: "Wait",
        why: "Test longer hours first. It costs far less than a chair.",
      },
      {
        label: "An e-commerce brand",
        q: "Double ad spend for the holiday season?",
        verified: "Last year's orders by week, from the store's own records.",
        estimate: "Cost to win one new customer at today's spend.",
        assumption: "Extra ad budget: $50,000.",
        unknown: "Whether new holiday buyers come back and buy again.",
        test: "Raise spend 25% for 3 weeks in one channel first.",
        change: "If the cost to win a customer rises by more than a third, cut back to today's level.",
        outcome: "Wait",
        why: "Scale in steps, not in one jump.",
      },
      {
        label: "A home-services (HVAC) firm",
        q: "Buy two more vans and hire two technicians?",
        verified: "Jobs turned away last season, from the booking log.",
        estimate: "Revenue per van per week at today's prices.",
        assumption: "Two vans and tools: $120,000.",
        unknown: "Whether skilled technicians can be hired in time.",
        test: "Lease one van for one season before buying two.",
        change: "If the leased van is not busy four days a week by month 2, do not buy.",
        outcome: "Go",
        why: "Go with one leased van. Buy the second only after the test.",
      },
      {
        label: "A software (SaaS) startup",
        q: "Hire a sales team, or keep growing through the product alone?",
        verified: "Sign-ups and paying customers by month, from the billing system.",
        estimate: "How long it takes to earn back the cost of a salesperson.",
        assumption: "Two salespeople for a year: $200,000.",
        unknown: "How many trial users would pay more with a sales call.",
        test: "One contract seller for 90 days, working only on warm trials.",
        change: "If deals from the seller do not cover their cost by day 90, stop.",
        outcome: "Wait",
        why: "Prove one seller pays before hiring a team.",
      },
      {
        label: "A construction contractor",
        q: "Bid for a contract three times bigger than our largest job?",
        verified: "Margins on the last 10 jobs, from the firm's own accounts.",
        estimate: "Cash needed before the first payment arrives.",
        assumption: "Contract size: $3,000,000.",
        unknown: "Payment terms the client will accept.",
        test: "Price it with a written cash plan and a partner for the riskiest part.",
        change: "If the cash gap is more than the credit line can cover, do not bid alone.",
        outcome: "Stop",
        why: "Stop bidding alone. Revisit with a partner or a smaller share.",
      },
    ],
  },
  {
    id: "uk",
    name: "UK",
    cases: [
      {
        label: "A café group",
        q: "Open a fourth café, or improve the three we have?",
        verified: "Sales by site and by hour, from the till system.",
        estimate: "Extra sales from longer hours at the busiest site.",
        assumption: "Fit-out for a new site: £150,000.",
        unknown: "Rent and staff costs for the new street.",
        test: "A 12-week pop-up or longer hours at the busiest café.",
        change: "If the test site misses the agreed weekly sales by week 8, do not sign a lease.",
        outcome: "Wait",
        why: "Test the demand before signing a ten-year lease.",
      },
      {
        label: "An accounting firm",
        q: "Add a fixed-fee monthly package for small clients?",
        verified: "Hours spent per client last year, from timesheets.",
        estimate: "Hours a standard monthly package would take.",
        assumption: "Package fee: £300 a month.",
        unknown: "How many current clients would switch.",
        test: "Offer it to 20 existing clients for one quarter.",
        change: "If average hours per package run over plan for two months, reprice.",
        outcome: "Go",
        why: "Go small. Reprice from real hours, not guesses.",
      },
    ],
  },
  {
    id: "ca",
    name: "Canada",
    cases: [
      {
        label: "A manufacturer",
        q: "Buy a second machine, or add a night shift?",
        verified: "Machine hours and orders from the last year.",
        estimate: "Extra units a night shift could make.",
        assumption: "Second machine: CAD 500,000.",
        unknown: "Extra units customers would really order.",
        test: "A trial night shift with a stop rule, before any machine is ordered.",
        change: "If the night shift runs under 60% busy for 6 weeks, end it.",
        outcome: "Wait",
        why: "Use the machine you have harder before buying another.",
      },
      {
        label: "A logistics firm",
        q: "Add five trucks for a new regional contract?",
        verified: "Loads per truck per week, from dispatch records.",
        estimate: "Empty miles on the new route.",
        assumption: "Five trucks: CAD 750,000.",
        unknown: "Whether the contract volume holds after year one.",
        test: "Subcontract the route for 3 months before buying trucks.",
        change: "If volume falls below the agreed weekly loads for a month, do not buy.",
        outcome: "Wait",
        why: "Let the contract prove its volume first.",
      },
    ],
  },
  {
    id: "au",
    name: "Australia",
    cases: [
      {
        label: "A retail brand",
        q: "Open a second shop, or put the money into selling online?",
        verified: "Shop and online sales by month, from the store's systems.",
        estimate: "Cost to win one online customer.",
        assumption: "Second shop: AUD 200,000.",
        unknown: "How much a second shop would take from the first.",
        test: "A small online push with a set budget and a clear stop point.",
        change: "If online sales do not reach the agreed level in 8 weeks, revisit the shop.",
        outcome: "Wait",
        why: "Try the cheaper route first.",
      },
      {
        label: "A gym and fitness studio",
        q: "Open a second studio across town?",
        verified: "Members, cancellations and class bookings, from the booking app.",
        estimate: "Members who would move to the new site.",
        assumption: "Fit-out: AUD 300,000.",
        unknown: "Local competition once the site opens.",
        test: "Run pop-up classes in the area for 8 weeks.",
        change: "If pop-up classes are less than half full by week 6, stop.",
        outcome: "Wait",
        why: "Prove local demand before the fit-out.",
      },
    ],
  },
  {
    id: "eu",
    name: "EU",
    cases: [
      {
        label: "A boutique hotel",
        q: "Renovate ten rooms to raise prices?",
        verified: "Occupancy and room rates by month, from the booking system.",
        estimate: "Rate guests would pay for a renovated room.",
        assumption: "Renovation: €400,000.",
        unknown: "Rooms lost while the work is done.",
        test: "Renovate two rooms first and price them higher for one season.",
        change: "If the two rooms do not hold the higher rate for 3 months, pause.",
        outcome: "Go",
        why: "Go in stages. Two rooms first.",
      },
    ],
  },
];

export function CaseStudies() {
  const [market, setMarket] = useState("us");
  const current = MARKETS.find((m) => m.id === market) ?? MARKETS[0];
  return (
    <section className="ob-method" id="cases">
      <p className="ob-kicker">Case studies</p>
      <h2>How it could work for a business like yours.</h2>
      <p className="ob-lead ob-measure">
        Every card is an illustrative example. Not real clients. Numbers are hypothetical and round. Tap a card for
        the full approach.
      </p>
      <div className="ob-case-tabs" role="tablist" aria-label="Markets">
        {MARKETS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={market === m.id}
            className={market === m.id ? "is-on" : undefined}
            onClick={() => setMarket(m.id)}
          >
            {m.name}
          </button>
        ))}
      </div>
      <div className="ob-case-grid">
        {current.cases.map((c) => (
          <details key={c.label} className="ob-glass ob-case">
            <summary>
              <span className="ob-case-tag">Illustrative example</span>
              <span className="ob-case-label">{c.label}</span>
              <span className="ob-case-q">{c.q}</span>
              <span className={`ob-case-out is-${c.outcome.toLowerCase()}`}>{c.outcome}</span>
            </summary>
            <dl>
              <dt>1 · Frame</dt>
              <dd>{c.q}</dd>
              <dt>2 · Gather and label</dt>
              <dd>
                <em data-tag="Verified">Verified</em> {c.verified}
                <br />
                <em data-tag="Estimate">Estimate</em> {c.estimate}
                <br />
                <em data-tag="Assumption">Assumption</em> {c.assumption}
                <br />
                <em data-tag="Unknown">Unknown</em> {c.unknown}
              </dd>
              <dt>3 · Small test first</dt>
              <dd>{c.test}</dd>
              <dt>4 · Signed change-course point</dt>
              <dd>{c.change}</dd>
              <dt>Outcome</dt>
              <dd>
                <strong>{c.outcome}.</strong> {c.why}
              </dd>
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
