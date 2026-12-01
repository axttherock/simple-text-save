// Case studies ("Our work"): anonymized, MBB-style, owner-approved on 2 Dec 2026 (see docs/CONTENT_STANDARDS.md).
//
// Rules for this file:
// - No client, founder, product, partner or investor names; no addresses, towns or dates that identify a client;
//   no searchable revenue or funding figures. Client-owned figures are withheld.
// - Every metric carries a label: Verified, Estimate, Assumption or Illustrative. Metrics come only from the source work.
// - No realized results are claimed: `realized` says so until the client confirms figures.
// - No quotes unless a real, approved quote exists.

export type MetricTag = "Verified" | "Estimate" | "Assumption" | "Illustrative";

export const INDUSTRY_FILTERS = ["Consumer goods & food", "Professional & financial services", "Technology & software", "Construction & real estate", "Hospitality"] as const;
export const SERVICE_FILTERS = ["Growth strategy", "Market entry", "Pricing & commercial model", "Financial analysis", "Operations", "Decision assurance"] as const;
export const OUTCOME_FILTERS = ["Revenue growth", "Market entry", "Margin & pricing", "Capital efficiency & risk", "Operating model"] as const;

export type CaseStudy = {
  slug: string;
  published: boolean;
  featured?: boolean; // shown on the home page (keep to three)
  kind: "independent" | "client" | "diagnostic";
  title: string;
  descriptor: string;
  industry: (typeof INDUSTRY_FILTERS)[number];
  service: (typeof SERVICE_FILTERS)[number];
  outcomeType: (typeof OUTCOME_FILTERS)[number];
  industries: string[]; // industry page slugs for cross-links
  capabilities: string[]; // capability page slugs for cross-links
  headline: string; // one-sentence outcome headline
  primary: { value: string; label: string; tag: MetricTag };
  summary: string; // short challenge summary for cards
  profile: string;
  challenge: string[];
  approach: { step: string; text: string }[];
  interventions: { heading: string; items: string[] }[];
  impact: { value: string; label: string; tag: MetricTag }[];
  realized: string;
  note?: string; // e.g. client figures withheld
  model?: "enrollment"; // interactive model on the page
  seo: { title: string; description: string };
};

const NOT_YET = "Realized results are not yet reported. They will be added only when the client confirms them.";

export const WORK: CaseStudy[] = [
  {
    slug: "snack-brand-second-production-line",
    published: true,
    featured: true,
    kind: "independent",
    title: "Filling new capacity at the right price",
    descriptor: "A founder-led US specialty snack manufacturer",
    industry: "Consumer goods & food",
    service: "Growth strategy",
    outcomeType: "Revenue growth",
    industries: ["manufacturing", "retail-consumer"],
    capabilities: ["growth", "pricing", "operations"],
    headline: "Price per ounce, not volume, decides whether doubled capacity pays — with about $9M a year at stake.",
    primary: { value: "~$9.2M a year", label: "at stake in how the new capacity is filled", tag: "Estimate" },
    summary: "A fast-growing snack maker doubled capacity and needed to know whether the new line would fill, and at what price.",
    profile:
      "A founder-led US specialty snack manufacturer, growing quickly, that had just doubled its production capacity with a second line and set a long-term nine-figure sales goal.",
    challenge: [
      "Leadership needed to know two things before committing sales and marketing resources: would the new line fill, and would two full lines reach the sales goal?",
      "Filling capacity with low-value volume would tie up ovens and people for little return.",
    ],
    approach: [
      { step: "Translate capacity into revenue", text: "Converted daily pack capacity into annual sales at today's product and channel mix." },
      { step: "Price every channel per ounce", text: "Built revenue per ounce by pack format and route to market from published prices." },
      { step: "Test the goal", text: "Solved for the average price per ounce and the number of lines the sales goal requires." },
      { step: "Label the evidence", text: "Separated verified figures, estimates and unknowns, and listed the data needed to close the gaps." },
      { step: "Plan a 90-day test", text: "Set checkpoints and change-course rules before any major commitment." },
    ],
    interventions: [
      { heading: "Capacity economics", items: ["Modeled two full lines at roughly double current sales: useful, but well short of the long-term goal."] },
      {
        heading: "Mix and pricing",
        items: [
          "Showed the same product earns almost three times more per ounce in small single-serve bags than in large club-store pouches.",
          "Ranked routes to market by revenue per ounce against the level the goal requires.",
        ],
      },
      { heading: "Decision rules", items: ["Defined the checkpoints and the data to confirm before scaling: pack weights, net price by route, line uptime and payment terms."] },
    ],
    impact: [
      { value: "~$9.2M a year", label: "Difference between filling the second line with low-value versus average-value orders", tag: "Estimate" },
      { value: "~$0.93M a month", label: "Sales capacity lost while both lines run part-full", tag: "Estimate" },
      { value: "18–24 months", label: "Time to fill the second line at current growth", tag: "Estimate" },
      { value: "~3×", label: "Revenue-per-ounce gap between small and large pack formats", tag: "Verified" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Filling new production capacity at the right price · Case study · AYAM Strategies",
      description: "How a founder-led US snack manufacturer learned that price per ounce, not volume, decides whether a second production line pays, with about $9M a year at stake.",
    },
  },
  {
    slug: "premium-food-brand-growth-sequence",
    published: true,
    kind: "independent",
    title: "Sequencing three growth channels from one demand map",
    descriptor: "A premium Brazilian food brand",
    industry: "Consumer goods & food",
    service: "Market entry",
    outcomeType: "Market entry",
    industries: ["retail-consumer"],
    capabilities: ["growth", "strategy", "data-analytics"],
    headline: "Three parallel growth bets replaced by one evidence-led sequence: corporate gifting first, then stores, then franchising.",
    primary: { value: "3 routes, 4 gates", label: "growth channels sequenced behind evidence gates", tag: "Estimate" },
    summary: "A premium food brand was weighing corporate gifting, new stores and franchising at the same time.",
    profile: "A premium Brazilian food brand weighing three growth routes at once: corporate gifting, new stores and franchise partners.",
    challenge: [
      "Pursuing all three routes at once would split a small team and limited capital across untested bets.",
      "Leadership needed to know which route to start with, and what evidence each later step should wait for.",
    ],
    approach: [
      { step: "Build one demand map", text: "Combined national income, retail and franchising data with the brand's existing footprint." },
      { step: "Find the fastest learning route", text: "Identified where demand evidence could be gathered quickly and cheaply." },
      { step: "Screen, don't lease", text: "Ranked cities and districts for stores as a screen, without committing to sites." },
      { step: "Gate every scale decision", text: "Defined a 90-day pilot with four gates and no invented thresholds." },
    ],
    interventions: [
      {
        heading: "Corporate gifting first",
        items: [
          "Year-end bonus payments are large and concentrated where the brand already sells, so gifting tests demand fastest before the holiday season.",
          "Built a scored shortlist of target companies.",
        ],
      },
      { heading: "Store screening", items: ["Ranked high-income districts, at about three times the city average, for future stores."] },
      { heading: "Pilot gates", items: ["Baseline: can we fulfil? Test: is engagement real? Learn: is it repeatable? Decide: scale, change or stop."] },
    ],
    impact: [
      { value: "15.6% vs 2.3%", label: "Food-franchising growth versus GDP in the latest year (context, not proof of demand)", tag: "Verified" },
      { value: "~3×", label: "Income in priority districts versus the city average", tag: "Estimate" },
      { value: "1 sequence", label: "Three simultaneous bets converted into one gated plan", tag: "Estimate" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Sequencing growth channels for a premium food brand · Case study · AYAM Strategies",
      description: "How a premium Brazilian food brand turned three parallel growth bets into one gated sequence: corporate gifting first, then stores, then franchising.",
    },
  },
  {
    slug: "craft-export-project-capacity",
    published: true,
    featured: true,
    kind: "independent",
    title: "Setting the safe limit for concurrent custom projects",
    descriptor: "A Japanese craft-sourcing and export business",
    industry: "Consumer goods & food",
    service: "Financial analysis",
    outcomeType: "Capital efficiency & risk",
    industries: ["manufacturing", "logistics-distribution"],
    capabilities: ["financial-analysis", "operations", "decision-assurance"],
    headline: "The contract terms that let the business safely run up to four custom projects at once, and the conditions that would make growth unsafe.",
    primary: { value: "4 projects", label: "safe concurrent ceiling under new contract terms", tag: "Estimate" },
    summary: "Each custom project committed costs months before payment. How many could the business carry at once?",
    profile: "A Japanese business that places traditional craft makers into bespoke international projects, handling sampling, development and logistics.",
    challenge: [
      "Each custom project commits maker costs months before the client's final payment.",
      "As project numbers grew, leadership needed to know how many it could carry without running out of cash or eroding margin under delays, cancellations and cost shocks.",
    ],
    approach: [
      { step: "Model the portfolio, not the project", text: "Built a portfolio cash-flow model in index units, with a standard contract equal to 100." },
      { step: "Stress the downside", text: "Tested base, defined-downside and combined-severe scenarios." },
      { step: "Find the binding constraint", text: "Identified which limit binds first in each case: management bandwidth, workshop capacity or liquidity." },
      { step: "Write the gates", text: "Defined explicit GO, WAIT and STOP conditions." },
    ],
    interventions: [
      {
        heading: "Contract terms",
        items: [
          "A standard pre-production advance of at least 75%, non-refundable once maker cost is committed.",
          "Currency and logistics pass-through on every new quote, for counsel to confirm.",
        ],
      },
      { heading: "Risk sharing", items: ["Written capacity confirmations and remake-sharing terms with each workshop, capping one project's worst case at half of cash headroom."] },
      { heading: "Liquidity discipline", items: ["A cash floor of six months' overhead, tracked against unrestricted cash."] },
    ],
    impact: [
      { value: "4 projects", label: "Growth ceiling set by workshop capacity, the binding constraint", tag: "Estimate" },
      { value: "11% vs 15%", label: "Stressed margin under current terms versus the floor, closed by pass-through clauses", tag: "Estimate" },
      { value: "~68 vs 50", label: "Severe-case funding need versus the amount assumed (index units)", tag: "Estimate" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Setting a safe limit for concurrent projects · Case study · AYAM Strategies",
      description: "How a Japanese craft-export business found its safe project ceiling and the contract terms (advances, pass-through, risk sharing) that keep growth cash-safe.",
    },
  },
  {
    slug: "insurance-agency-enrollment-hours",
    published: true,
    featured: true,
    kind: "independent",
    title: "Putting scarce team hours where they earn most",
    descriptor: "A small US health-insurance agency",
    industry: "Professional & financial services",
    service: "Operations",
    outcomeType: "Revenue growth",
    industries: ["professional-services"],
    capabilities: ["operations", "financial-analysis", "decision-assurance"],
    headline: "An hour spent retaining existing members earned more than twice an hour spent winning new ones, and one number would reverse the call.",
    primary: { value: "$22 vs $9", label: "net kept per team hour: retention versus acquisition", tag: "Estimate" },
    summary: "A small agency had more deadline work than team hours and had to choose between renewals and new customers.",
    profile: "A small US health-insurance agency serving individual marketplace members, facing an annual enrollment deadline with a fixed team.",
    challenge: [
      "Before the coverage deadline, the agency had more must-do renewal work than team hours.",
      "Leadership had to choose where marginal hours went: protecting existing members, or buying leads for new ones.",
    ],
    approach: [
      { step: "Put both options on one basis", text: "Commission after reversals, with every team hour costed, per 100 members and per 100 leads." },
      { step: "Map the capacity crunch", text: "Compared the must-do hours before the deadline with the hours available." },
      { step: "Find the deciding number", text: "Solved for the call-retention rate at which the answer flips." },
      { step: "Stress-test the call", text: "Ranked which inputs could reverse it." },
      { step: "Design the first test", text: "Forty prioritized calls with a written change-course rule." },
    ],
    interventions: [
      { heading: "Prioritization", items: ["Call members affected by carriers leaving the market first, then those facing the largest price rises."] },
      { heading: "Lead discipline", items: ["Fund a lead source only once it clears a payback line per paid member."] },
      { heading: "Compliance guardrail", items: ["Call only members with consent on file: regulatory access, not cash, is the main risk."] },
      { heading: "Working model", items: ["An eleven-tab model with labeled inputs, sensitivity, call priority and lead payback."] },
    ],
    impact: [
      { value: "$21.96 vs $9.17", label: "Net kept per team hour: retention versus acquisition (stand-in inputs)", tag: "Estimate" },
      { value: "330 h vs 314 h", label: "Must-do hours versus hours available before the deadline", tag: "Estimate" },
      { value: "7.3 in 100", label: "Called members who must stay because of the call for retention to win", tag: "Estimate" },
    ],
    realized: NOT_YET,
    model: "enrollment",
    seo: {
      title: "Allocating scarce team hours before a deadline · Case study · AYAM Strategies",
      description: "How a small US health-insurance agency compared retention and acquisition per team hour, found the number that flips the call, and prioritized under a hard deadline.",
    },
  },
  {
    slug: "software-premium-tier-launch",
    published: true,
    kind: "independent",
    title: "Proving a premium tier before a public launch",
    descriptor: "A founder-led trading-software publisher",
    industry: "Technology & software",
    service: "Pricing & commercial model",
    outcomeType: "Margin & pricing",
    industries: ["technology-saas"],
    capabilities: ["strategy", "pricing", "decision-assurance"],
    headline: "A paid 30-day closed release replaced a public launch, to test whether the premium tier adds contribution or simply moves existing revenue.",
    primary: { value: "30-day test", label: "with three written thresholds before any public launch", tag: "Estimate" },
    summary: "Would a new premium tier add contribution, or move revenue from existing products?",
    profile: "A founder-led publisher of trading-methodology software with several existing packages, preparing to launch a new top tier.",
    challenge: [
      "The new tier could add revenue, or cannibalize higher-contribution products, overload the founder's time and upset existing owners.",
      "Unit sales alone would not reveal which.",
    ],
    approach: [
      { step: "Define value correctly", text: "Contribution after subtracting what each buyer would otherwise have bought, within available founder hours." },
      { step: "Frame the options", text: "Credited upgrade, successor top tier and invite-only expert edition, each with a test for rejecting it." },
      { step: "Set the gates", text: "Written GO, WAIT and STOP conditions." },
      { step: "Design the test", text: "Two invited groups, the intended price, a time log and a day-30 decision." },
    ],
    interventions: [
      { heading: "Launch governance", items: ["A start trigger, three written thresholds and a one-page entitlement memo.", "An upgrade-credit rule for existing owners."] },
      { heading: "Risk control", items: ["Counsel review of the invitation and regulatory position; process-only marketing."] },
      { heading: "Measurement", items: ["A closed release with time tracking per buyer."] },
    ],
    impact: [
      { value: "+57%", label: "Year-on-year growth in new retail traders at a major exchange (market context)", tag: "Verified" },
      { value: "0", label: "Untested public launches: the decision now rests on measured incremental contribution", tag: "Estimate" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Testing a premium software tier before launch · Case study · AYAM Strategies",
      description: "How a trading-software publisher replaced a public launch with a paid 30-day closed release that measures incremental contribution and founder time.",
    },
  },
  {
    slug: "consumer-records-service-launch",
    published: true,
    kind: "independent",
    title: "Testing who pays before a consumer launch",
    descriptor: "A UK consumer digital-services start-up",
    industry: "Technology & software",
    service: "Pricing & commercial model",
    outcomeType: "Market entry",
    industries: ["technology-saas"],
    capabilities: ["strategy", "pricing", "financial-analysis"],
    headline: "Only a one-off product makes money per customer, so a 90-day priced pilot replaced a full launch.",
    primary: { value: "~967 → ~67", label: "packs a year needed to break even, by moving to the higher price", tag: "Estimate" },
    summary: "A start-up had a documented need but no evidence of who would pay, at what price or through which channel.",
    profile: "A UK start-up planning a consumer service that helps people keep the records they need in financial disputes.",
    challenge: [
      "The need was documented, but free alternatives exist and no evidence showed who would pay, at what price or through which channel.",
      "A full launch would commit fixed cash before demand was proven.",
    ],
    approach: [
      { step: "Size the need from public evidence", text: "Ombudsman complaint volumes and published guidance." },
      { step: "Compare pricing models", text: "Monthly, annual and one-off pack economics per customer." },
      { step: "Find the break-even driver", text: "Support time per customer, not price alone." },
      { step: "Design the pilot with pass marks", text: "Pre-set GO, WAIT, REDIRECT and STOP criteria." },
    ],
    interventions: [
      { heading: "Pilot design", items: ["Two price points for a one-off dispute pack, sold directly and through at least two referral intermediaries."] },
      { heading: "Measurement", items: ["Founder minutes per pack measured from the first customer.", "Five pass marks for GO, including unrelated buyers, contribution per pack and intermediary referrals."] },
    ],
    impact: [
      { value: "214,600", label: "New ombudsman complaints in the latest year", tag: "Verified" },
      { value: "~£2–3", label: "Loss per customer a month on a monthly subscription, before acquisition cost", tag: "Estimate" },
      { value: "~67 vs ~967", label: "Packs a year to break even at the higher versus the lower price", tag: "Estimate" },
      { value: "£2,440–£7,900", label: "Year-1 fixed cash, before build cost, not committed until demand is proven", tag: "Estimate" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Testing willingness to pay before a consumer launch · Case study · AYAM Strategies",
      description: "How a UK consumer start-up found that only a one-off product makes money per customer, and replaced a launch with a 90-day priced pilot.",
    },
  },
  {
    slug: "cross-border-advisory-pricing",
    published: true,
    kind: "independent",
    title: "Designing a commercial model that protects cash and margin",
    descriptor: "A Japan-based cross-border advisory firm",
    industry: "Professional & financial services",
    service: "Pricing & commercial model",
    outcomeType: "Margin & pricing",
    industries: ["professional-services"],
    capabilities: ["pricing", "strategy"],
    headline: "A two-stage model replaced outcome-guaranteed fixed fees and low retainers, protecting cash, margin and delivery capacity.",
    primary: { value: "~⅓", label: "of the diagnostic day rate earned on typical retainers", tag: "Verified" },
    summary: "Fixed fees carried open-ended risk; low retainers compressed the effective day rate.",
    profile: "A small Japan-based professional-services firm advising Japanese SMEs going overseas and foreign firms entering Japan.",
    challenge: [
      "The firm's pricing exposed it to two risks: fixed fees that guaranteed third-party outcomes, and low monthly retainers that compressed its day rate.",
    ],
    approach: [
      { step: "Ground the decision in official evidence", text: "Government, trade-agency and industry-association sources." },
      { step: "Test each model", text: "Fixed fee, retainer and success fee against margin, cash conversion, capacity and client acceptance." },
      { step: "Check the legal frame", text: "Payment-term rules under the amended subcontract law." },
      { step: "Design the hybrid", text: "Stage the work and price each stage for its risk." },
    ],
    interventions: [
      { heading: "Stage 1", items: ["A scope-bounded diagnostic sprint: 50% deposit, 50% on completion."] },
      { heading: "Stage 2", items: ["Prepaid, hour-capped monthly implementation, or fixed-fee modules."] },
      { heading: "Success fees", items: ["Optional upside only where attribution is objective."] },
    ],
    impact: [
      { value: "~¥35,500", label: "Effective day rate on typical SME retainers", tag: "Verified" },
      { value: "¥108,000–110,100", label: "Spot diagnostic day rate", tag: "Verified" },
      { value: "60 days", label: "Maximum payment term under the amended law", tag: "Verified" },
    ],
    realized: NOT_YET,
    seo: {
      title: "A commercial model for a cross-border advisory firm · Case study · AYAM Strategies",
      description: "How a Japan-based advisory firm replaced risky fixed fees and low retainers with a two-stage model that protects cash, margin and capacity.",
    },
  },
  {
    slug: "photo-authentication-resource-allocation",
    published: true,
    kind: "independent",
    title: "Reallocating six months of resources to the evidence that matters",
    descriptor: "A seed-stage image-authentication technology company",
    industry: "Technology & software",
    service: "Decision assurance",
    outcomeType: "Capital efficiency & risk",
    industries: ["technology-saas"],
    capabilities: ["strategy", "financial-analysis", "decision-assurance"],
    headline: "Two loss-making growth paths stopped, and six months of resources redirected to the smallest pilots that test willingness to pay.",
    primary: { value: "~20×", label: "the assumed ad rate needed for the consumer model to work", tag: "Estimate" },
    summary: "A seed-stage company had three expansion paths and no proof that anyone would pay.",
    profile: "A seed-stage technology company in Japan with patent-pending authenticated photo capture, weighing insurers, public-sector workflows and a consumer app abroad.",
    challenge: [
      "With limited runway, leadership had three expansion paths and no verified willingness to pay in any of them.",
      "Major insurers had already adopted back-end image forensics that do not change their claim workflows.",
    ],
    approach: [
      { step: "Build an evidence pack", text: "Verified, estimated and unknown facts for each option." },
      { step: "Model each option", text: "A base case plus ±20% sensitivity on every input." },
      { step: "Find what changes the answer", text: "Price levels and real customer evidence, not input tweaks." },
      { step: "Decide initiative by initiative", text: "GO, WAIT or STOP for each, with dated stop criteria." },
    ],
    interventions: [
      { heading: "GO", items: ["An independent tamper and spoofing test, with a budget cap and a success metric."] },
      { heading: "WAIT", items: ["A municipal pilot, once scope is agreed in writing.", "An insurer co-funded pilot, once costs are shared.", "Business pilots abroad, once a paying sponsor exists."] },
      { heading: "STOP", items: ["A broad insurance API roll-out.", "An advertising-funded consumer app abroad."] },
    ],
    impact: [
      { value: "±20%", label: "Input changes that did not alter the conclusion: no option had positive expected value in the base case", tag: "Estimate" },
      { value: "~¥21.5M", label: "First-year contract value one insurer would need to pay back integration and security costs", tag: "Estimate" },
      { value: "~20×", label: "Advertising rate needed for the consumer model, versus the rate assumed", tag: "Estimate" },
    ],
    realized: NOT_YET,
    seo: {
      title: "Reallocating a start-up's resources to evidence · Case study · AYAM Strategies",
      description: "How a seed-stage image-authentication company stopped two loss-making paths and focused six months on the smallest pilots that test willingness to pay.",
    },
  },
  {
    slug: "building-system-commercial-test",
    published: true,
    kind: "client",
    title: "Taking a patented building system to market without ceding the rights",
    descriptor: "An architect-founder with a patented house-building system",
    industry: "Construction & real estate",
    service: "Growth strategy",
    outcomeType: "Market entry",
    industries: ["construction-hvac"],
    capabilities: ["strategy", "growth", "decision-assurance"],
    headline: "A 12-month regional commercial test through a partner builder, preserving the founder's intellectual property and royalty income.",
    primary: { value: "12 months", label: "regional test with three staged pass marks", tag: "Estimate" },
    summary: "A proven building system needed a route to homebuyers without ceding control of the rights.",
    profile: "An architect-founder in France who developed and patented a house-building system proven on completed projects, aiming to sell to homebuyers within three years.",
    challenge: [
      "The system had proven itself technically, but not commercially with the public.",
      "The founder wanted a route to market that kept control of the intellectual property and generated recurring income.",
    ],
    approach: [
      { step: "Identify the deciding numbers", text: "Cost accuracy, builder margin after royalty, and a demand threshold." },
      { step: "Choose the channel", text: "A partner builder and a dedicated salesperson under the founder's control." },
      { step: "Clear the first risk", text: "The insurer's written position before any quote." },
      { step: "Stage the test", text: "Prepare, launch and prove, each with a pass mark." },
    ],
    interventions: [
      { heading: "Commercial structure", items: ["An access fee plus a royalty on each house."] },
      { heading: "Preparation", items: ["Nine written gate conditions before launch: insurance, energy regulation, trademark and licence."] },
      { heading: "Pass marks", items: ["Launch: 15 qualified contacts and 3 signed design studies.", "Proof: 3 houses signed, with cost variance under 3%."] },
    ],
    impact: [
      { value: "Withheld", label: "Cost accuracy and builder economics, verified from the client's own records", tag: "Verified" },
      { value: "3 houses", label: "Signed in 12 months: the demand threshold for national expansion", tag: "Assumption" },
    ],
    realized: NOT_YET,
    note: "Client engagement. Names removed and figures that belong to the client withheld.",
    seo: {
      title: "Bringing a patented building system to market · Case study · AYAM Strategies",
      description: "How an architect-founder planned a 12-month regional commercial test through a partner builder while keeping control of the intellectual property.",
    },
  },
  {
    slug: "payments-verification-startup",
    published: true,
    kind: "client",
    title: "Proving the value case before approaching banks",
    descriptor: "A pre-revenue payments-verification technology start-up",
    industry: "Technology & software",
    service: "Decision assurance",
    outcomeType: "Capital efficiency & risk",
    industries: ["technology-saas"],
    capabilities: ["financial-analysis", "decision-assurance", "strategy"],
    headline: "Early bank outreach replaced by a fixed-fee verification sprint that measures the four numbers a bank will test first.",
    primary: { value: "4 metrics", label: "defined for a design partner to measure before outreach", tag: "Estimate" },
    summary: "A start-up wanted to approach banks before its value case had been measured.",
    profile: "A pre-revenue start-up building a pre-commit verification layer for high-stakes payments and automated actions.",
    challenge: [
      "The founder planned to approach banks quickly, but none of the four numbers a bank's finance and risk teams would check had been measured.",
      "The founder's own model implied an exposure far beyond any real market, so it could not support a price.",
    ],
    approach: [
      { step: "Redefine value", text: "Manual review displaced, net of the cost of the escalations that remain." },
      { step: "Name the four numbers", text: "Share auto-cleared, share escalated, review time displaced, and cost and quality of remaining decisions." },
      { step: "Solve, don't forecast", text: "An exact-arithmetic model that solves the break-even loss per preventable failure for each type of buyer." },
      { step: "Gate the outreach", text: "Written GO, WAIT and STOP conditions." },
    ],
    interventions: [
      { heading: "Verification sprint", items: ["Technical checks and a synthetic auto-clear and escalation run, at a fixed fee."] },
      { heading: "Definitions first", items: ["Auto-clear, escalation and exception agreed in writing before testing."] },
      { heading: "Claims discipline", items: ["Unverified claims and time-saving figures held back until measured."] },
    ],
    impact: [
      { value: "4", label: "Buyer-checkable value metrics replacing an implausible headline exposure", tag: "Estimate" },
      { value: "0", label: "Unverified claims put in front of the first bank", tag: "Estimate" },
    ],
    realized: NOT_YET,
    note: "Client engagement. Names removed and figures that belong to the client withheld.",
    seo: {
      title: "Proving a fintech value case before sales · Case study · AYAM Strategies",
      description: "How a pre-revenue payments-verification start-up replaced early bank outreach with a fixed-fee sprint measuring the four numbers buyers test first.",
    },
  },
  {
    slug: "bakery-group-production-model",
    published: true,
    kind: "diagnostic",
    title: "Settling the production model before scaling",
    descriptor: "A UK artisan bakery-café group",
    industry: "Hospitality",
    service: "Operations",
    outcomeType: "Operating model",
    industries: ["hospitality", "retail-consumer"],
    capabilities: ["operations", "growth"],
    headline: "The production model — what to make centrally and what to finish in front of the customer — identified as the decision to settle before the next openings.",
    primary: { value: "161 hours", label: "of trading a week across two sites", tag: "Verified" },
    summary: "A two-site bakery-café group planned rapid expansion; its production model would be copied at every new site.",
    profile: "A founder-led artisan bakery-café group with two sites and a stated goal of fifteen within five years.",
    challenge: [
      "Every product must look freshly made across long trading days.",
      "At the opening pace the goal implies, the production model chosen now will be copied at every new site, while rising wage costs make every duplicated hour more expensive.",
    ],
    approach: [
      { step: "Map trading hours and freshness needs", text: "Across both sites, by day and product." },
      { step: "Quantify cost pressure", text: "Wage-floor, employer-tax and business-rate changes." },
      { step: "Frame the decision product by product", text: "Finish on site, protect on site, centralize, or prepare centrally and finish locally." },
      { step: "Name the deciding number", text: "Paid hours that genuinely leave the second site's rota, minus the daily cost of moving product." },
    ],
    interventions: [
      { heading: "Production map", items: ["A product-by-product starting hypothesis, to be replaced with the client's data."] },
      { heading: "Decision framing", items: ["Three decisions framed for the next five sites."] },
    ],
    impact: [
      { value: "161 hours", label: "Trading hours a week across two sites", tag: "Verified" },
      { value: "+43%", label: "Rise in the national minimum wage over five years", tag: "Verified" },
      { value: "~15 weeks", label: "Between openings at the pace the growth goal implies", tag: "Estimate" },
    ],
    realized: "Diagnostic stage: the decision is framed, with no recommendation yet.",
    seo: {
      title: "Choosing a production model before scaling · Case study · AYAM Strategies",
      description: "How a growing artisan bakery-café group framed the central-versus-on-site production decision before copying it across new sites.",
    },
  },
];

/** Removed from the site (2 Dec 2026): old URLs redirect to the case-study list. */
export const REMOVED_WORK_SLUGS = ["real-estate-brokerage-growth", "bookkeeping-firm-second-hire"];

export const PUBLISHED_WORK = WORK.filter((w) => w.published);
export const FEATURED_WORK = PUBLISHED_WORK.filter((w) => w.featured);
export const findWork = (slug: string) => PUBLISHED_WORK.find((w) => w.slug === slug);

export const KIND_LABEL: Record<CaseStudy["kind"], string> = {
  independent: "Independent analysis · names removed",
  client: "Client engagement · names removed, client figures withheld",
  diagnostic: "Diagnostic · names removed",
};
