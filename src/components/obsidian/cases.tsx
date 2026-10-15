import { useState } from "react";

type Case = { label: string; q: string; diagnosis: string[]; test: string; change: string };

const MARKETS: { id: string; name: string; cases: Case[] }[] = [
  {
    "id": "us",
    "name": "US",
    "cases": [
      {
        "label": "A dental clinic",
        "q": "Add a second hygiene chair, or extend opening hours?",
        "diagnosis": [
          "Check first: how full the current chair is, by hour and day.",
          "Numbers that matter: no-show rate, waiting list, time per visit.",
          "Likely risk: hiring a second hygienist takes longer than planned.",
          "Hidden cost: insurance billing delays that slow cash coming in."
        ],
        "test": "Open extra evening slots for a set number of weeks before buying a chair.",
        "change": "If evening slots stay well under half full, keep one chair."
      },
      {
        "label": "An e-commerce brand",
        "q": "Increase ad spend for the holiday season?",
        "diagnosis": [
          "Check first: cost to win one customer at today's spend.",
          "Numbers that matter: repeat-purchase rate, margin after shipping and returns.",
          "Likely risk: each extra dollar of ads brings fewer buyers.",
          "Hidden cost: returns and state sales tax on new channels."
        ],
        "test": "Raise spend in one channel for a few weeks before scaling.",
        "change": "If the cost to win a customer rises past the agreed limit, scale back."
      },
      {
        "label": "A home-services (HVAC) firm",
        "q": "Add vans and hire more technicians?",
        "diagnosis": [
          "Check first: jobs turned away last season, and why.",
          "Numbers that matter: revenue per van per week, callback rate.",
          "Likely risk: skilled technicians are hard to hire in time.",
          "Hidden cost: insurance, fuel and idle vans in the off-season."
        ],
        "test": "Lease one van for a season before buying more.",
        "change": "If the leased van is not busy most days by the agreed date, do not buy."
      },
      {
        "label": "A software (SaaS) startup",
        "q": "Hire a sales team, or keep growing through the product alone?",
        "diagnosis": [
          "Check first: where today's paying customers come from.",
          "Numbers that matter: trial-to-paid rate, churn, time to earn back a hire.",
          "Likely risk: long sales cycles eat cash before deals close.",
          "Hidden cost: onboarding and tools for each new seller."
        ],
        "test": "One contract seller for a fixed period, working only on warm trials.",
        "change": "If deals do not cover the seller's cost by the end of the period, stop."
      },
      {
        "label": "A construction contractor",
        "q": "Bid for a contract much bigger than our largest job?",
        "diagnosis": [
          "Check first: margins on recent jobs, not just revenue.",
          "Numbers that matter: cash needed before the first payment, bonding capacity.",
          "Likely risk: one delay that stalls the whole cash flow.",
          "Hidden cost: retainage held back until the job is finished."
        ],
        "test": "Price it with a written cash plan, and a partner for the riskiest part.",
        "change": "If the cash gap is bigger than the credit line, do not bid alone."
      }
    ]
  },
  {
    "id": "uk",
    "name": "UK",
    "cases": [
      {
        "label": "A café group",
        "q": "Open another café, or improve the ones we have?",
        "diagnosis": [
          "Check first: sales by site and by hour.",
          "Numbers that matter: margin per cover, staff cost share, rent per week.",
          "Likely risk: a new site takes trade from an existing one.",
          "Hidden cost: business rates, VAT timing and a long lease."
        ],
        "test": "A pop-up or longer hours at the busiest café for a set period.",
        "change": "If the test misses the agreed weekly sales, do not sign a lease."
      },
      {
        "label": "An accounting firm",
        "q": "Add a fixed-fee monthly package for small clients?",
        "diagnosis": [
          "Check first: hours actually spent per client last year.",
          "Numbers that matter: hours per package, client mix, staff capacity.",
          "Likely risk: scope creep turns a fixed fee into unpaid hours.",
          "Hidden cost: extra work at VAT and year-end deadlines."
        ],
        "test": "Offer it to a small group of existing clients for one quarter.",
        "change": "If hours per package run over plan for two months, reprice."
      }
    ]
  },
  {
    "id": "ca",
    "name": "Canada",
    "cases": [
      {
        "label": "A manufacturer",
        "q": "Buy another machine, or add a night shift?",
        "diagnosis": [
          "Check first: how busy the current machine really is.",
          "Numbers that matter: machine hours, scrap rate, firm orders.",
          "Likely risk: extra output with no extra orders.",
          "Hidden cost: night-shift premiums, maintenance and HST on equipment."
        ],
        "test": "A trial night shift with a stop rule, before any machine is ordered.",
        "change": "If the night shift stays well under the agreed load, end it."
      },
      {
        "label": "A logistics and trucking firm",
        "q": "Add trucks for a new regional contract?",
        "diagnosis": [
          "Check first: loads per truck per week today.",
          "Numbers that matter: empty miles, fuel, driver availability.",
          "Likely risk: contract volume drops after the first year.",
          "Hidden cost: insurance, permits and trucks sitting idle."
        ],
        "test": "Subcontract the route for a few months before buying trucks.",
        "change": "If volume falls below the agreed weekly loads, do not buy."
      }
    ]
  },
  {
    "id": "au",
    "name": "Australia",
    "cases": [
      {
        "label": "A retail brand",
        "q": "Open a second shop, or put the money into selling online?",
        "diagnosis": [
          "Check first: shop and online sales by month.",
          "Numbers that matter: cost to win an online customer, margin after GST and delivery.",
          "Likely risk: a second shop takes sales from the first.",
          "Hidden cost: lease length, fit-out and returns online."
        ],
        "test": "A small online push with a set budget and a clear stop point.",
        "change": "If online sales miss the agreed level, revisit the shop option."
      },
      {
        "label": "A gym and fitness studio",
        "q": "Open a second studio across town?",
        "diagnosis": [
          "Check first: members, cancellations and class bookings.",
          "Numbers that matter: members who would move, cost per new member.",
          "Likely risk: local competition once the site opens.",
          "Hidden cost: fit-out, equipment and slow early months."
        ],
        "test": "Run pop-up classes in the area for a set number of weeks.",
        "change": "If pop-up classes stay under half full, stop."
      }
    ]
  },
  {
    "id": "eu",
    "name": "EU",
    "cases": [
      {
        "label": "A boutique hotel",
        "q": "Renovate rooms to raise prices?",
        "diagnosis": [
          "Check first: occupancy and room rates by month.",
          "Numbers that matter: the rate guests would pay for a renovated room.",
          "Likely risk: rooms out of action during the work.",
          "Hidden cost: VAT on works, permits and lost bookings."
        ],
        "test": "Renovate a few rooms first and price them higher for one season.",
        "change": "If those rooms do not hold the higher rate, pause the rest."
      }
    ]
  }
];

export function CaseStudies() {
  const [market, setMarket] = useState("us");
  const current = MARKETS.find((m) => m.id === market) ?? MARKETS[0];
  return (
    <section className="ob-method" id="cases">
      <p className="ob-kicker">How I approach it</p>
      <h2>How I approach common decisions.</h2>
      <p className="ob-lead ob-measure">Pick your market. Open a card to see what I check first and how I would test it.</p>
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
              <span className="ob-case-tag">{current.name}</span>
              <span className="ob-case-label">{c.label}</span>
              <span className="ob-case-q">{c.q}</span>
            </summary>
            <dl>
              <dt>Diagnosis</dt>
              <dd>
                <ul>
                  {c.diagnosis.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </dd>
              <dt>Approach</dt>
              <dd>
                <ol>
                  <li>Frame the one decision: {c.q.charAt(0).toLowerCase() + c.q.slice(1)}</li>
                  <li>
                    Label every number <em data-tag="Verified">Verified</em> <em data-tag="Estimate">Estimate</em>{" "}
                    <em data-tag="Assumption">Assumption</em> <em data-tag="Unknown">Unknown</em>
                  </li>
                  <li>Small test before spending big: {c.test.charAt(0).toLowerCase() + c.test.slice(1)}</li>
                  <li>Signed change-course point: {c.change.charAt(0).toLowerCase() + c.change.slice(1)}</li>
                </ol>
              </dd>
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
