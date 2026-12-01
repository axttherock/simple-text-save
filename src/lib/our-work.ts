// "Our Work": anonymized decision analyses.
//
// Rules for this file (see docs/CONTENT_STANDARDS.md):
// - No client, founder, product, partner or investor names; no street addresses; no figure that identifies a business.
// - Every number carries an evidence label: Verified, Estimate, Assumption or Unknown.
// - Fill a field only from the source document. Leave it out rather than invent it.
// - kind "client" needs the client's written approval before `published: true`.
// - Analyses that used a business's own (non-public) figures stay `published: false` until that business approves.
//
// Kinds (master plan §15):
//   client       A. approved client story (none published yet)
//   independent  B. independent analysis built mainly from public information
//   illustrative C. fictional example that shows the method

export type Evidence = "Verified" | "Estimate" | "Assumption" | "Unknown";
export type Verdict = "GO" | "WAIT" | "STOP" | "BRIEF";

export type WorkItem = {
  slug: string;
  kind: "client" | "independent" | "illustrative";
  published: boolean;
  sector: string;
  region: string;
  industries: string[]; // industry slugs (src/lib/industries.ts)
  capabilities: string[]; // capability slugs (src/lib/capabilities.ts)
  title: string;
  question: string;
  verdict: Verdict;
  answer: string; // the conclusion, stated first
  confidence?: "Low" | "Medium" | "High";
  context: string;
  insight?: string;
  options?: { name: string; detail: string }[];
  evidence: { label: string; value?: string; tag: Evidence; note: string }[];
  framework?: string;
  cases?: { name: string; detail: string }[]; // base / downside, only where the source has them
  gates?: { go?: string[]; wait?: string[]; stop?: string[]; redirect?: string[] };
  reversal?: string; // what would change the answer
  experiment?: string; // smallest safe test
  stopCondition?: string;
  plan?: { when: string; what: string }[];
  nextSteps?: string[];
  model?: "enrollment"; // interactive model shown on the page
  basis: string; // what the analysis was built from
};

export const WORK: WorkItem[] = [
  {
    slug: "snack-brand-second-production-line",
    kind: "independent",
    published: true,
    sector: "Consumer packaged goods",
    region: "United States",
    industries: ["manufacturing", "retail-consumer"],
    capabilities: ["growth", "pricing", "operations"],
    title: "Will a second production line reach the long-term sales goal?",
    question: "Can a fast-growing snack brand fill its newly doubled production capacity, and does that reach its nine-figure sales goal?",
    verdict: "GO",
    answer: "Yes, the second line can fill. No, two lines alone cannot reach the goal. Price per ounce, not volume, decides whether the extra oven time is worth it.",
    context:
      "The brand roughly doubled its daily packing capacity and set a long-term sales goal in the nine figures. The question was whether the new line would fill, and what filling it would be worth.",
    insight:
      "The same product earns almost three times as much per ounce in a small grab-and-go bag as in a large club-store pouch. Filling the new line with low-value ounces instead of average ones could cost about $9.2M a year: same ovens, same people, very different result.",
    evidence: [
      { label: "Revenue per ounce: small bag vs club pouch", value: "$2.66 vs $0.99", tag: "Verified", note: "Published retail prices." },
      { label: "Two full lines at today's prices", value: "About double this year's sales", tag: "Estimate", note: "Line capacity × current pack mix." },
      { label: "Time to fill the second line", value: "18–24 months", tag: "Estimate", note: "At about 50% annual growth." },
      { label: "Ounces per package", value: "About 5", tag: "Assumption", note: "Used to convert packs to ounces." },
      { label: "Customer payment terms", tag: "Unknown", note: "Doubling sales could tie up significant working capital." },
    ],
    framework: "Capacity × mix × price per ounce, compared with the average price per ounce the sales goal requires.",
    reversal: "The answer changes if the realised average price per ounce stays at or below today's level as volume grows.",
    nextSteps: [
      "Confirm ounces per package and revenue per ounce by product and channel, after discounts.",
      "Measure line uptime, days worked and changeover time.",
      "Model working capital at double sales with actual customer payment terms.",
    ],
    basis: "Independent analysis from public information.",
  },
  {
    slug: "premium-food-brand-growth-sequence",
    kind: "independent",
    published: true,
    sector: "Premium food",
    region: "Brazil",
    industries: ["retail-consumer"],
    capabilities: ["growth", "strategy", "data-analytics"],
    title: "Gifting, stores or franchising: which growth play comes first?",
    question: "For a premium food brand, which growth channel should come first: corporate gifting, new stores or franchise partners?",
    verdict: "GO",
    answer: "Go on focused corporate gifting now, and gate every scale decision with the brand's own evidence.",
    context:
      "The brand was weighing three growth routes at once. Year-end bonus pay is large and lands heavily where the brand already sells, so gifting learns fastest before the holidays and then informs the store and franchise maps.",
    insight: "One demand map, three plays in sequence: gifting now, store screening next (screen, do not lease), franchising only after repeatability.",
    evidence: [
      { label: "Growth in 2025: food franchising vs GDP", value: "15.6% vs 2.3%", tag: "Verified", note: "National statistics office and franchise association. Context, not proof of demand for the brand." },
      { label: "Priority district income multiple", value: "About 3× city average", tag: "Estimate", note: "Public census and income data." },
      { label: "Margin per gift kit", tag: "Unknown", note: "Requires the brand's cost data." },
    ],
    experiment: "A 90-day pilot with four gates and no invented thresholds.",
    plan: [
      { when: "Days 0–14", what: "Baseline: can we fulfil?" },
      { when: "Days 15–45", what: "Test: is engagement real?" },
      { when: "Days 46–75", what: "Learn: is it repeatable?" },
      { when: "Days 76–90", what: "Decide: scale, change or stop." },
    ],
    reversal: "Disproved if business-gift geography does not match consumer demand or premium catchments.",
    basis: "Independent analysis from public information.",
  },
  {
    slug: "insurance-agency-enrollment-hours",
    kind: "independent",
    published: true,
    sector: "Health insurance agency",
    region: "United States",
    industries: ["professional-services"],
    capabilities: ["operations", "financial-analysis", "decision-assurance"],
    title: "Renewals or new customers: where should scarce team hours go?",
    question: "Before the enrollment deadline, should a small health-insurance agency spend its limited hours calling existing members or winning new ones?",
    verdict: "GO",
    answer: "Go: call existing members first, starting with those whose carrier is leaving and those facing the largest price rises. Put hours into new customers only after a lead source clears the payback line.",
    confidence: "Medium",
    context:
      "Work that cannot wait before the deadline needs about 330 team hours against roughly 314 available, so there are no spare hours for prospecting. A customer who signs after the deadline starts a month later, and that month earns no commission.",
    insight:
      "The call rests on one number: how many called members stay because they were called. The model assumes 10 in 100; below about 7 in 100, an hour on new customers earns more.",
    evidence: [
      { label: "Net money kept per team hour: renewal vs new", value: "$21.96 vs $9.17", tag: "Estimate", note: "Built from stand-in inputs; the agency's own figures replace them." },
      { label: "Deadline for January 1 coverage", value: "December 15", tag: "Verified", note: "Official marketplace enrollment calendar." },
      { label: "Members retained because of a call", value: "10 in 100", tag: "Assumption", note: "Measured over the first 40 calls." },
      { label: "Deadline workload vs hours available", value: "330 h vs 314 h", tag: "Estimate", note: "Stand-in member count and weekly hours." },
    ],
    framework: "One basis for both options: commission after reversals, with every team hour costed. Compared per 100 members and per 100 leads.",
    reversal: "Fewer than about 7 in 100 called members stay because of the call.",
    experiment: "Forty calls to the highest-priority members, counting saves.",
    stopCondition: "Fewer than 3 saves in the first 40 calls: change course.",
    model: "enrollment",
    basis: "Independent analysis and an eleven-tab working model, built from public facts and stand-in inputs.",
  },
  {
    slug: "software-premium-tier-launch",
    kind: "independent",
    published: true,
    sector: "Trading software",
    region: "United States",
    industries: ["technology-saas"],
    capabilities: ["strategy", "pricing", "decision-assurance"],
    title: "Launch a premium product tier now, or prove it first?",
    question: "Should a specialist trading-software publisher launch its new top-tier product to the public now?",
    verdict: "WAIT",
    answer: "Wait on a public launch. A paid 30-day closed release is the path to GO.",
    context:
      "The new tier implements the publisher's full methodology and is not yet on sale. Demand in the market is rising, but three things are unproven: how much revenue would be new rather than moved from existing products, how many founder hours each buyer needs, and whether existing owners see the price as fair.",
    insight:
      "The case rests on whether each sale still adds contribution after subtracting what that buyer would otherwise have bought, within the founder hours available. Unit sales alone do not settle it.",
    options: [
      { name: "Credited upgrade", detail: "Charge for the new capability and credit what owners already paid. Reject if upgraders name a planned purchase as their alternative." },
      { name: "Successor top tier", detail: "A one-time licence at or above today's top package. Reject if demand comes mostly from existing package buyers." },
      { name: "Invite-only expert edition", detail: "The product plus contracted founder time, priced against consulting. Reject if it replaces higher-value consulting." },
    ],
    evidence: [
      { label: "New retail traders at a major derivatives exchange", value: "+57% year on year", tag: "Verified", note: "Public exchange filing, Q2 2025." },
      { label: "New vs displaced revenue", tag: "Unknown", note: "Measured in the closed release." },
      { label: "Founder hours per buyer", tag: "Unknown", note: "Tracked with a time log during the release." },
    ],
    gates: {
      go: [
        "Contribution remains after displaced purchases are subtracted",
        "The share of genuinely incremental buyers meets the written threshold",
        "Onboarding fits within the founder's hours per buyer",
        "The entitlement is distinct from existing products, and counsel approves process-only marketing",
      ],
      wait: ["Upgrades cannot yet be separated from substitution", "Support load is unclear or above the hours limit", "Onboarding materials are unfinished"],
      stop: [
        "Most demand would otherwise buy higher-contribution products",
        "Owners widely see the new tier as something they already paid for",
        "It cannot be marketed without leaning on performance claims",
      ],
    },
    experiment: "Two invited groups (existing owners; course buyers) for 30 days at the intended price, with a time log.",
    nextSteps: [
      "Set the start trigger, three written thresholds and a one-page entitlement memo.",
      "Write the upgrade-credit rule for existing owners.",
      "Have counsel review the invitation and the regulatory status of each entity.",
      "Read results against the thresholds at day 30 and decide GO, WAIT or STOP.",
    ],
    basis: "Independent analysis from public information only. No confidential company data.",
  },
  {
    slug: "craft-export-project-capacity",
    kind: "independent",
    published: true,
    sector: "Craft manufacturing and export",
    region: "Japan",
    industries: ["manufacturing", "logistics-distribution"],
    capabilities: ["financial-analysis", "operations", "decision-assurance"],
    title: "How many custom projects can the business carry at once?",
    question: "How many concurrent custom export projects can a craft-sourcing business take on, and on what contract terms?",
    verdict: "WAIT",
    answer: "Wait, with a defined path to GO for up to four standard projects.",
    context:
      "The business places traditional craft makers into bespoke international projects, with sampling, development and logistics. Each project commits maker costs months before final payment, so running several at once raises the question of how many it can carry.",
    insight:
      "The constraint is whether concurrent projects stay cash-liquid, margin-protected and deliverable under delays, cancellations and cost shocks. Project profitability alone does not settle it.",
    evidence: [
      { label: "Stressed margin", value: "11% vs 15% floor", tag: "Estimate", note: "Model stress case." },
      { label: "Workshop capacity ceiling", value: "4 standard projects", tag: "Estimate", note: "Proxy from workshop slots." },
      { label: "Severe-case liquidity need", value: "About 68 vs 50 units assumed", tag: "Estimate", note: "Index units: standard contract = 100. Not a forecast." },
    ],
    cases: [
      { name: "Base", detail: "Up to 6 projects; management bandwidth binds; cash does not bind under the advance terms." },
      { name: "Defined downside", detail: "4 projects; workshop slots bind; cash about 3 units above the reserve. Sets the GO ceiling at four." },
      { name: "Combined severe", detail: "0 projects; a funding gap of about 18 units. Liquidity or contractual risk transfer must come first." },
    ],
    gates: {
      go: [
        "An advance of at least 75% before production, non-refundable once maker cost is committed",
        "Currency and logistics passed through or hedged, so stressed margin stays at 15% or more",
        "Remake liability shared or capped at half of cash headroom per project",
        "Liquidity that survives the severe case",
      ],
      wait: ["An advance of 70–75%, or stressed margin of 10–15%", "10–25% of maker cost committed before approval", "Would exceed four workshop slots in production"],
      stop: ["More than 25% of maker cost committed before signed approval", "One project's worst-case loss exceeds cash headroom above the reserve", "Stressed margin below 10%"],
    },
    nextSteps: [
      "Make a 75% non-refundable pre-production advance the standard quote term.",
      "Add currency and logistics pass-through clauses to every new quote, for counsel to confirm.",
      "Obtain written slot confirmations and remake-sharing terms from each workshop.",
      "Set a cash floor equal to six months of overhead.",
    ],
    basis: "Independent analysis from public information, with an illustrative index model (not a forecast).",
  },
  {
    slug: "consumer-records-service-launch",
    kind: "independent",
    published: true,
    sector: "Consumer digital services",
    region: "United Kingdom",
    industries: ["technology-saas"],
    capabilities: ["strategy", "pricing", "financial-analysis"],
    title: "Launch a consumer records service, or test who pays first?",
    question: "Should a founder launch a consumer service that keeps personal evidence for financial disputes, and with which pricing model?",
    verdict: "WAIT",
    answer: "Wait. Test who pays before committing to a launch: a 90-day pilot of one-off dispute packs at two price points, sold directly and through referral partners.",
    confidence: "Medium",
    context:
      "The need is documented: the financial ombudsman tells consumers to keep records and received 214,600 new complaints in 2025/26. But free alternatives exist, paid vaults sell in a narrow monthly price band, and there is no verified evidence on willingness to pay, conversion or churn.",
    insight: "Support time, not price alone, sets break-even. Sell the moment of need, not storage.",
    evidence: [
      { label: "Ombudsman new complaints, 2025/26", value: "214,600", tag: "Verified", note: "Published annual figure." },
      { label: "Monthly subscription economics", value: "About −£2 to −£3 per customer a month", tag: "Estimate", note: "Before acquisition cost." },
      { label: "Break-even for the higher-priced pack", value: "About 67 packs a year", tag: "Estimate", note: "Depends on assumed support cost." },
      { label: "Support cost per customer", value: "£6 a month (range £2–£10)", tag: "Assumption", note: "The biggest driver; measured from the first customer." },
      { label: "Standalone willingness to pay", tag: "Unknown", note: "The pilot measures it." },
    ],
    gates: {
      go: [
        "At least 10 unrelated buyers after refunds",
        "At least £25 contribution per pack after acquisition cost",
        "Founder time per pack within the set limit",
        "At least 2 intermediaries signed, 1 referring a paying customer",
      ],
      redirect: ["Consumer sales fail but at least 2 intermediaries pay: redirect to a business channel"],
    },
    experiment: "A 90-day pilot of one-off packs at two prices, direct and through at least two intermediaries.",
    basis: "Independent analysis from public sources and labeled assumptions.",
  },
  {
    slug: "cross-border-advisory-pricing",
    kind: "independent",
    published: true,
    sector: "Professional services",
    region: "Japan",
    industries: ["professional-services"],
    capabilities: ["pricing", "strategy"],
    title: "Fixed fee, retainer or success fee: which commercial model holds?",
    question: "What commercial model should a small firm advising on cross-border expansion adopt?",
    verdict: "GO",
    answer: "Go on a two-stage hybrid: a fixed-fee diagnostic sprint with a deposit, then capped, prepaid implementation. Success fees only as optional upside where attribution is objective.",
    context:
      "Official evidence rejects both all-inclusive, outcome-guaranteed fixed fees and low-priced open-ended retainers. Expansion is a multi-stage process that takes years to pay off, so guaranteeing third-party outcomes inside one fee forces the firm to absorb open-ended risk.",
    evidence: [
      { label: "Typical SME retainer, per consultant day", value: "About ¥35,500", tag: "Verified", note: "Industry association benchmark (¥142,000 a month over 4 days)." },
      { label: "Spot diagnostic day rate", value: "¥108,000–¥110,100", tag: "Verified", note: "Industry association benchmark." },
      { label: "Maximum payment term under amended subcontract law", value: "60 days", tag: "Verified", note: "Effective January 1, 2026." },
    ],
    nextSteps: [
      "Stage 1: scope-bounded diagnostic sprint, 50% deposit and 50% on completion.",
      "Stage 2: prepaid monthly implementation with explicit hour caps, or fixed-fee modules.",
    ],
    basis: "Independent analysis from official government and industry sources.",
  },
  {
    slug: "photo-authentication-resource-allocation",
    kind: "independent",
    published: true,
    sector: "Image authentication technology",
    region: "Japan and India",
    industries: ["technology-saas"],
    capabilities: ["strategy", "financial-analysis", "decision-assurance"],
    title: "Where should a seed-stage startup put the next six months?",
    question: "Should a seed-stage photo-authentication startup invest in insurers, public-sector pilots or consumer growth in India over the next six months?",
    verdict: "WAIT",
    answer: "No large revenue investment yet. Put resources into the smallest pilot that tests one question: will domestic businesses and public bodies pay for authenticated capture built into their claims and disaster-response work?",
    context:
      "Leading insurers have already deployed back-end image forensics that do not change the policyholder's claim workflow. In the base case of the model, none of the options has a positive expected value, and moving each input by ±20% does not change that. What would change it is a materially different price, or real customer evidence.",
    evidence: [
      { label: "Insurer adoption of back-end image forensics", value: "Deployed in 2026", tag: "Verified", note: "Public announcements by major insurers." },
      { label: "Pilot cash spend cap", value: "About ¥4.2M (¥3.2M after subsidy)", tag: "Assumption", note: "Model input." },
      { label: "Contract value one insurer would need to pay back", value: "About ¥21.5M in year one", tag: "Estimate", note: "Against assumed security, integration and hosting costs." },
      { label: "Consumer ad model in India", value: "About ₹1.04 lost per monthly user", tag: "Estimate", note: "Model output." },
      { label: "Buyer willingness to pay", tag: "Unknown", note: "Unverified across all options." },
    ],
    options: [
      { name: "Independent tamper and spoofing test — GO", detail: "Run with limited conditions; success means a spoof rate of 10% or less and half the control group's." },
      { name: "Municipal disaster-photo pilot — WAIT", detail: "First agree scope in writing with the department that owns the workflow." },
      { name: "Insurer co-funded pilot — WAIT", detail: "Hold until an insurer agrees to share the cost." },
      { name: "Broad insurance API roll-out — STOP", detail: "Not now." },
      { name: "Consumer ad-funded app in India — STOP", detail: "Stop further investment." },
    ],
    stopCondition: "If no insurer agrees to share pilot costs and a willingness-to-pay measure by the set date, keep insurance to information gathering and consider licensing the technology.",
    basis: "Independent analysis from public sources, with a decision model whose figures are estimates and assumptions, not company results.",
  },
  {
    slug: "bakery-group-production-model",
    kind: "independent",
    published: true,
    sector: "Bakery and café group",
    region: "United Kingdom",
    industries: ["hospitality", "retail-consumer"],
    capabilities: ["operations", "growth"],
    title: "Settle the production model before site three",
    question: "As a two-site bakery brand plans fifteen sites in five years, what should be made centrally and what finished in front of the customer?",
    verdict: "BRIEF",
    answer: "Preliminary brief: settle the production model before the next opening, because it will be copied at every site that follows.",
    context:
      "Two sites now trade 161 hours a week, and every hour the product must look freshly made. The stated goal implies an opening roughly every 15 weeks. With the UK wage floor up 43% in five years, every duplicated hour costs more.",
    evidence: [
      { label: "Weekly trading hours across both sites", value: "161", tag: "Verified", note: "Published opening hours." },
      { label: "National Living Wage, 2021–2026", value: "+43%", tag: "Verified", note: "Government published rates." },
      { label: "Opening pace the goal implies", value: "About one every 15 weeks", tag: "Estimate", note: "Straight-line path to the stated goal." },
      { label: "Site-level unit economics", tag: "Unknown", note: "Requires the business's figures." },
    ],
    basis: "Preliminary brief from public sources only.",
  },
  {
    slug: "real-estate-brokerage-growth",
    kind: "independent",
    published: true,
    sector: "Residential real estate brokerage",
    region: "United States",
    industries: ["professional-services"],
    capabilities: ["growth", "data-analytics"],
    title: "Deepen existing relationships, or buy new leads?",
    question: "Should a family-owned city brokerage grow through the owners and landlords it already knows, or spend more to win new leads across the metro area?",
    verdict: "BRIEF",
    answer: "Proposal stage: a two-page GO / WAIT / STOP report on this one growth decision.",
    context:
      "The firm's edge is a tight cluster of owners: its published transactions sit in three neighboring buildings, and about half of its active listings are in one. The pressure is a softening market: sub-$1M condo sales are shrinking, most condos close below list, and rental vacancy is the highest for the season since 2020.",
    evidence: [
      { label: "Share of active listings in one building", value: "About half", tag: "Verified", note: "From the firm's public website." },
      { label: "Market softening", tag: "Verified", note: "Public sales and vacancy data." },
      { label: "Cost and conversion of purchased leads", tag: "Unknown", note: "Requires the firm's figures." },
    ],
    basis: "Decision-report proposal from public sources only.",
  },
  {
    slug: "bookkeeping-firm-second-hire",
    kind: "illustrative",
    published: true,
    sector: "Professional services",
    region: "Fictional six-person firm",
    industries: ["professional-services"],
    capabilities: ["operations", "financial-analysis"],
    title: "Hire a second senior bookkeeper before January, or wait?",
    question: "Should a six-person bookkeeping firm hire a second senior bookkeeper before January, or wait?",
    verdict: "WAIT",
    answer: "Wait, with a test: hire part-time for six months, then decide.",
    context:
      "Hiring full-time before new work is signed puts a fixed cost on uncertain revenue. Not hiring keeps the owner as the bottleneck through the busiest months.",
    options: [
      { name: "A. Hire full-time now", detail: "Frees about two owner days a week, but adds a fixed salary before new work is signed." },
      { name: "B. Hire part-time for six months, then decide", detail: "Lower fixed cost and an easy exit; slower to take work off the owner." },
      { name: "C. Do not hire; raise prices and release the smallest clients", detail: "No new payroll; risks losing clients the firm wants to keep." },
    ],
    evidence: [
      { label: "Owner hours on client work", tag: "Verified", note: "From the owner's own timesheets." },
      { label: "Hours a new hire saves after three months", tag: "Estimate", note: "Role description and typical ramp-up." },
      { label: "Whether two prospects sign in Q1", tag: "Unknown", note: "Not known until they decide." },
    ],
    reversal: "Both prospects sign before December 15, or owner hours stay above 50 a week after the part-time hire starts.",
    plan: [
      { when: "Weeks 1–2", what: "Post a part-time role and set a firm start date." },
      { when: "Weeks 3–8", what: "Track owner hours weekly against the baseline." },
      { when: "Week 8", what: "Review: hire full-time, keep part-time, or stop." },
    ],
    basis: "Fictional example showing the Decision Report format. Not a client.",
  },
  // ---- Client engagements: published on the owner's instruction (1 Dec 2026). The client's own figures are withheld. ----
  {
    slug: "building-system-commercial-test",
    kind: "client",
    published: true,
    sector: "Construction technology",
    region: "France",
    industries: ["construction-hvac"],
    capabilities: ["strategy", "growth", "decision-assurance"],
    title: "Bring a patented building system to market without giving up the rights",
    question: "How should an architect take a proprietary house-building system to homebuyers within three years, while keeping the intellectual property?",
    verdict: "GO",
    answer: "Go for a 12-month regional commercial test, after 90 days of preparation, carried by a partner builder and a dedicated salesperson. The designer keeps the rights and is paid through an access fee and a royalty on each house.",
    confidence: "Medium",
    context:
      "The technique has proven itself on site; its next proof is sales to the public. Until now it had been presented to partners, not to families. The recommended route hands selling to a regional builder and a named salesperson under the designer's control, then opens further channels one at a time.",
    insight:
      "Everything depends on a partner who earns a living from the system. The first point to confirm is the insurer's position, in writing, before the first quote.",
    evidence: [
      { label: "Estimate vs final cost on a completed build", tag: "Verified", note: "From the project's own records. Client figure, withheld." },
      { label: "Builder margin after the royalty", tag: "Verified", note: "From the client's own simulation; builder overheads still to confirm. Client figure, withheld." },
      { label: "Houses signed in 12 months to prove public demand", value: "3", tag: "Assumption", note: "The threshold that opens the next stage." },
      { label: "Insurer's position on technical approval", tag: "Unknown", note: "To be confirmed by letter before the first quote." },
    ],
    plan: [
      { when: "Months 1–3 · Prepare", what: "Insurance, energy regulations, trademark, licence. Pass mark: nine gate conditions confirmed in writing." },
      { when: "Months 4–9 · Launch", what: "Public offer, dedicated salesperson, showroom. Pass mark: 15 qualified contacts and 3 signed design studies." },
      { when: "Months 10–15 · Prove", what: "Contracts and first builds. Pass mark: 3 houses signed, with cost variance under 3%." },
    ],
    reversal: "The plan changes if the insurer will not cover the system without further technical approval, or if the builder's overheads leave too little margin after the royalty.",
    nextSteps: ["Obtain the insurer's written position.", "Confirm the partner builder's overheads.", "Then franchise and national network decisions, on real sales figures."],
    basis: "Decision report for a client engagement, using the client's own figures. Names removed; client figures withheld.",
  },
  {
    slug: "payments-verification-startup",
    kind: "client",
    published: true,
    sector: "Fintech infrastructure",
    region: "International",
    industries: ["technology-saas"],
    capabilities: ["financial-analysis", "decision-assurance", "strategy"],
    title: "Prove the value case before approaching banks",
    question: "Should a pre-revenue payments-verification startup begin bank outreach now, or first prove its review economics?",
    verdict: "WAIT",
    answer: "Wait on outreach and revenue share. Start with a short, fixed-fee verification sprint: the first bank approached will test the claims before it tests the price.",
    context:
      "The product is a pre-commit layer for high-stakes payments and automated actions: routine actions clear automatically with a signed receipt, and edge cases go to a person with the evidence attached. The value case is testable, but none of its four deciding numbers had been measured. The founder's own model inputs implied an exposure far larger than any real market, so they could not support a price.",
    insight:
      "Value is manual review displaced, net of the cost of the escalations that remain. A bank's finance and risk teams can check it once four numbers are measured against a design partner's baseline.",
    evidence: [
      { label: "Share of actions cleared automatically", tag: "Unknown", note: "Measured with a design partner's data." },
      { label: "Share escalated to a person", tag: "Unknown", note: "Measured with a design partner's data." },
      { label: "Review time displaced", tag: "Unknown", note: "Against the partner's baseline." },
      { label: "Cost and quality of the remaining decisions", tag: "Unknown", note: "Against the partner's baseline." },
      { label: "Loss per preventable failure each buyer must confirm", tag: "Estimate", note: "Solved exactly as a break-even threshold per buyer segment. Client inputs withheld." },
    ],
    framework: "An exact-arithmetic model: rather than forecast savings, it solves for the loss per preventable failure at which the product breaks even for each type of buyer, so a buyer can check it against its own records.",
    gates: {
      go: [
        "The verification phase is delivered",
        "Core technical claims are verified, or partially verified with stated limits",
        "A design partner's data measures the four numbers",
        "Role and payment terms are written and reviewed by counsel",
      ],
      wait: ["Some technical materials are not yet supplied", "No design partner is in place", "Public benchmark claims are unresolved"],
      stop: ["Unverified claims would have to be presented to buyers", "A claim is refused for verification", "Customer data is offered before an agreement covers it"],
    },
    experiment: "A fixed-fee verification sprint: technical checks and a synthetic run of auto-clear and escalation, before any outreach.",
    basis: "Engagement brief and financial model for a client engagement, using the founder's own inputs. Names removed; client figures withheld.",
  },
];

export const PUBLISHED_WORK = WORK.filter((w) => w.published);
export const findWork = (slug: string) => PUBLISHED_WORK.find((w) => w.slug === slug);

export const KIND_LABEL: Record<WorkItem["kind"], string> = {
  client: "Client engagement · names removed, client figures withheld",
  independent: "Independent analysis · names removed",
  illustrative: "Illustrative example · fictional",
};
