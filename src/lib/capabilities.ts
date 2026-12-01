// Consulting capabilities. One template renders every page (src/routes/capabilities/$slug.tsx).
// Only publish a capability the founder delivers today (master plan §10). `published: false` keeps it off the site.

export type Capability = {
  slug: string;
  published: boolean;
  name: string;
  summary: string;
  problem: string;
  when: string[];
  questions: string[];
  inputs: string[];
  method: string[];
  outputs: string[];
  exclusions: string[];
  guides: string[]; // decision-guide slugs
  calculator?: boolean; // link to the break-even calculator
};

const NOT_ADVICE = "Legal, tax, accounting, audit and regulated investment advice";

export const CAPABILITIES: Capability[] = [
  {
    slug: "strategy",
    published: true,
    name: "Strategy",
    summary: "Choosing where to compete and what to commit to, one consequential decision at a time.",
    problem: "Owners face several attractive options at once and limited cash and time to pursue them. Choosing badly locks in cost for years.",
    when: ["You are choosing between growth routes and can fund only one.", "A partner, investor or lender needs a written rationale.", "The team disagrees and the decision keeps slipping."],
    questions: ["Which option creates the most contribution per unit of scarce resource?", "What must be true for each option to work, and how would we know early?", "What is the smallest commitment that tests the riskiest assumption?"],
    inputs: ["The options on the table", "Recent revenue and margin by line", "Cash position and commitments", "Any market evidence you already have"],
    method: ["Frame the single decision and the options", "Label every input Verified, Estimate, Assumption or Unknown", "Build base and downside cases", "Write the case against each option", "Define gates for GO, WAIT and STOP"],
    outputs: ["A 2–3 page GO / WAIT / STOP report", "The model behind it", "Written reversal thresholds and a stop rule"],
    exclusions: [NOT_ADVICE, "Running the chosen strategy", "Guaranteed outcomes"],
    guides: ["should-i-open-a-second-location"],
  },
  {
    slug: "growth",
    published: true,
    name: "Growth",
    summary: "Testing expansion, new channels and new markets before the full commitment.",
    problem: "Growth decisions often fail on demand that was assumed rather than tested, or on new revenue that is really moved from existing sales.",
    when: ["You are planning a second site, a new product line or a new market.", "A channel looks promising but unproven.", "You need to know how much of the new revenue is genuinely new."],
    questions: ["Will it reach break-even, and by which month?", "How much revenue is incremental rather than displaced?", "Which test proves or disproves demand fastest and cheapest?"],
    inputs: ["Unit economics today", "Expected costs of the expansion", "Evidence of demand and its source"],
    method: ["Unit economics at the new site or channel", "Cannibalisation check", "Staged commitment with a threshold per stage", "Pilot design with budget and deadline"],
    outputs: ["GO / WAIT / STOP report", "Pilot plan with success numbers", "Stop rule written before money is committed"],
    exclusions: [NOT_ADVICE, "Running marketing or sales campaigns", "Lease negotiation"],
    guides: ["should-i-open-a-second-location", "should-i-sign-this-lease"],
    calculator: true,
  },
  {
    slug: "financial-analysis",
    published: true,
    name: "Financial analysis",
    summary: "Cash, payback and downside cases for commitments you cannot easily reverse.",
    problem: "A commitment that looks affordable on annual averages can fail in a slow month, or pay back far later than planned.",
    when: ["You are about to sign a loan, lease or large purchase.", "A lender or partner asks for a cash plan.", "You need a downside case you can trust."],
    questions: ["Can the business carry the payment in its slowest month?", "How long until the investment pays back, under a realistic case?", "What happens if sales come in 30% lower?"],
    inputs: ["12–24 months of monthly revenue and costs, or the figures you trust", "The terms of the commitment", "Known seasonal patterns"],
    method: ["Monthly cash model", "Break-even and payback calculation", "Base and downside cases", "Sensitivity of the answer to each input"],
    outputs: ["Decision report with the model", "One-page summary for lenders or partners (Assured Rollout)"],
    exclusions: [NOT_ADVICE, "Bookkeeping or statutory accounts", "Arranging finance"],
    guides: ["should-i-take-a-business-loan", "should-i-sign-this-lease"],
    calculator: true,
  },
  {
    slug: "operations",
    published: true,
    name: "Operations",
    summary: "Capacity, hiring and supplier decisions that set your cost base.",
    problem: "Adding people, equipment or suppliers changes fixed costs before the revenue to support them is certain.",
    when: ["You are hiring ahead of revenue.", "A bottleneck is turning work away.", "You are considering a cheaper supplier or new equipment."],
    questions: ["What capacity is actually used today, by hour and day?", "What revenue must a hire or purchase support, and by when?", "Is there a part-time, contract or trial route to the same capacity?"],
    inputs: ["Hours, utilisation or throughput data", "Cost of the hire, equipment or supplier", "Quotes and lead times"],
    method: ["Capacity baseline", "Ramp-up and payback", "Trial design (contract help, trial order, leased equipment)", "Written change-course point"],
    outputs: ["GO / WAIT / STOP report", "Trial plan", "Stop rule"],
    exclusions: [NOT_ADVICE, "Recruitment", "Vendor management"],
    guides: ["should-i-hire-full-time", "should-i-switch-suppliers"],
  },
  {
    slug: "pricing",
    published: true,
    name: "Pricing",
    summary: "Price changes and pricing models, sized against the customers you want to keep.",
    problem: "Price is the strongest margin lever and the one owners test least. Fear of losing customers often costs more than the customers would.",
    when: ["Input costs have risen and margins are shrinking.", "You are choosing between subscription, one-off and tiered pricing.", "A new product needs a launch price."],
    questions: ["What happens to volume and margin at each price point?", "How much volume can you lose before a price rise stops paying?", "Should the change be made in one step or two?"],
    inputs: ["Prices, volumes and variable costs by product", "History of past price changes", "Customer segments"],
    method: ["Contribution per unit before and after", "Maximum tolerable volume loss", "Segment-level sensitivity", "Staged change with a rollback trigger"],
    outputs: ["Pricing recommendation with the model", "Rollback trigger written in advance"],
    exclusions: [NOT_ADVICE, "Competition-law advice"],
    guides: ["should-i-raise-my-prices"],
  },
  {
    slug: "data-analytics",
    published: true,
    name: "Data analytics",
    summary: "Turning the data you already have into the few numbers a decision depends on.",
    problem: "Most owners have more data than they use, spread across tools. The decision usually turns on two or three numbers hidden in it.",
    when: ["You have sales, booking or customer data but no clear read.", "You need to locate demand geographically or by segment.", "A decision depends on a figure nobody has measured."],
    questions: ["Which two or three numbers decide this?", "What does your own data already show about them?", "What is the cheapest way to measure what is missing?"],
    inputs: ["Exports from your sales, booking or accounting tools", "Public data where relevant"],
    method: ["Data audit and cleaning", "Segment and geographic analysis", "Measurement plan for the unknowns"],
    outputs: ["Short analysis with charts and tables", "Measurement plan", "Inputs for the decision model"],
    exclusions: [NOT_ADVICE, "Building or maintaining data systems"],
    guides: [],
  },
  {
    slug: "decision-assurance",
    published: true,
    name: "Decision assurance",
    summary: "An independent second check before you sign, with written gates and a 90-day follow-up.",
    problem: "Once money is committed, weak results are easy to explain away. Without written gates, a test becomes a sunk cost.",
    when: ["You have already decided but want an independent check before signing.", "You are running a pilot and need clear pass marks.", "A staged rollout needs a threshold for each stage."],
    questions: ["What would prove this decision wrong?", "Which threshold, by which date, triggers GO, WAIT or STOP?", "Did the decision perform as expected 90 days later?"],
    inputs: ["The decision and its business case", "Any existing plan or model"],
    method: ["Independent review of the case", "Reversal thresholds and stop rules", "Check-ins during the test or rollout", "90-day follow-up to score the call"],
    outputs: ["Written gates and stop rules", "Check-in notes", "90-day score of the decision"],
    exclusions: [NOT_ADVICE, "Audit or assurance in the accounting sense"],
    guides: [],
  },
  {
    slug: "acquisition-analysis",
    published: true, // Confirmed by the founder on 1 Dec 2026.
    name: "Acquisition analysis",
    summary: "Testing the case for buying a business, a location or a book of clients before you sign.",
    problem: "Owners buying a business usually see the seller's numbers and the asking price, but not what the business must earn after the purchase to carry the debt and repay the investment.",
    when: ["You have been offered a business, a competitor's location or a client book.", "You need a walk-away price before negotiating.", "A lender asks how the purchase will be repaid."],
    questions: [
      "What cash does the business generate after a fair salary for whoever runs it?",
      "At the asking price and the proposed financing, can it carry the payments in a slow month?",
      "How much of the revenue depends on the seller or a few customers?",
      "What is the highest price at which the purchase still pays back within your target?",
    ],
    inputs: ["The seller's last 2–3 years of results", "Asking price and proposed financing", "Customer and revenue concentration", "Your plans for the business after purchase"],
    method: [
      "Separate verified results from the seller's projections",
      "Cash available for debt service after an owner's salary",
      "Payback and debt-service cover in base and downside cases",
      "Customer and key-person concentration check",
      "Walk-away price and the conditions to make an offer",
    ],
    outputs: ["GO / WAIT / STOP on the purchase at the asking price", "Walk-away price and the reasoning", "Questions to resolve before signing"],
    exclusions: [NOT_ADVICE, "Formal due diligence and quality-of-earnings work by accountants", "Legal review of the purchase agreement", "Business valuation for tax or court purposes"],
    guides: ["should-i-take-a-business-loan"],
    calculator: true,
  },
];

export const PUBLISHED_CAPABILITIES = CAPABILITIES.filter((c) => c.published);
export const findCapability = (slug: string) => PUBLISHED_CAPABILITIES.find((c) => c.slug === slug);
