// Research library articles (master plan §13). Rendered by src/routes/insights/$slug.tsx.
// Template: executive summary → key findings → framework → exhibit → analysis → implications → sources.
// Charts marked `illustrative: true` use fictional figures and are labeled on the page. Never invent a source.
// Set `published: false` to keep an article as an unreviewed draft.


export const categories = [
  "Strategy",
  "Growth",
  "Operations",
  "Finance & Capital",
  "Pricing",
  "Leadership",
  "Economic Outlook",
] as const;

export type Category = (typeof categories)[number];

export type Exhibit = {
  title: string;
  unit: string;
  data: { label: string; value: number }[];
  /** Optional horizontal reference line, e.g. a stop-rule threshold */
  reference?: { value: number; label: string };
  source: string;
  illustrative: boolean;
};

export type ContentType = "Original research" | "Business brief" | "Decision playbook";

export type Article = {
  slug: string;
  published: boolean;
  type: ContentType;
  topics: string[];
  geography: string;
  updated?: string;
  methodology: string;
  category: Category;
  title: string;
  dek: string;
  author: string;
  date: string; // ISO date
  readTime: string;
  flagship?: boolean;
  /** Optional URL to a downloadable PDF of the full report */
  pdf?: string;
  executiveSummary: string;
  keyFindings: string[];
  framework: { title: string; intro: string; steps: { name: string; text: string }[] };
  exhibit: Exhibit;
  analysis: string[];
  implications: string[];
  sources?: { label: string; url?: string }[];
};

const author = "Akshat Singh Chauhan, MBA";

export const articles: Article[] = [
  {
    slug: "before-the-big-spend",
    published: true,
    type: "Original research",
    topics: ["Strategy", "Advisory market"],
    geography: "Global (10 countries)",
    methodology: "A review of the published pricing and service pages of 31 advisory firms in 10 countries, October 2026. Counts what firms publish, not what they may offer on request. Two third-party survey figures are cited separately with their sources.",
    category: "Strategy",
    title: "Before the Big Spend: What Advisory Firms Leave Out",
    dek: "A review of the published offers of 31 advisory firms in ten countries finds that almost none build a small, budgeted test into the engagement before a client commits capital.",
    author,
    date: "2026-11-04",
    readTime: "9 min read",
    flagship: true,
    executiveSummary:
      "Owner-led businesses make their largest commitments : leases, loans, hires, new sites, with less structured analysis than any other part of the economy. When they do buy advice, the engagement usually ends at a recommendation. In October 2026 I reviewed the published pricing and service pages of 31 advisory firms across ten countries. Thirty of the 31 did not offer a small test before the main spend. The gap matters because the most expensive errors in a commitment decision are rarely errors of analysis; they are untested assumptions about demand, timing and cost that a modest pilot would have exposed.",
    keyFindings: [
      "30 of 31 advisory firms reviewed (97%) did not include a small, budgeted test before the main commitment in their published offer.",
      "Published offers rarely distinguished verified figures from estimates, leaving clients unable to see which numbers the recommendation depends on.",
      "Separately, Source Global Research reports that 23% of US clients believe management consulting firms charge more in fees than they add in value.",
      "A survey of small businesses by Zeqr, reported by Business Matters, found 22% considered external consulting advice too complicated to act on.",
    ],
    framework: {
      title: "Four safeguards for a commitment decision",
      intro: "I assess any advisory engagement for a major commitment against four safeguards. Each one addresses a distinct failure mode.",
      steps: [
        { name: "Labeled evidence", text: "Every figure is marked Verified, Estimate or Unknown, so the decision-maker sees exactly where the uncertainty sits." },
        { name: "A small test", text: "Unknowns that drive the answer are tested at small scale, with their own budget, timeline and success numbers." },
        { name: "A written stop rule", text: "The conditions for stopping or changing course are written down before money is committed, not after." },
        { name: "Aligned fees", text: "A fixed fee agreed in advance, identical whatever the answer, with no commissions from the options recommended." },
      ],
    },
    exhibit: {
      title: "Advisory firms reviewed, by whether a small test is offered before the main commitment",
      unit: "firms",
      data: [
        { label: "No small test offered", value: 30 },
        { label: "Small test offered", value: 1 },
      ],
      source: "AYAM Strategies review of the published pricing and service pages of 31 advisory firms in 10 countries, October 2026.",
      illustrative: false,
    },
    analysis: [
      "Most engagements are scoped around a deliverable — a report, a model, a deck — rather than around the decision itself. Once the deliverable is accepted, the engagement ends, and the client carries the untested assumptions into execution alone.",
      "A small test changes the economics of being wrong. Leasing one van for a season, opening evening appointments before buying a second chair, or placing a single trial order with a new supplier costs a fraction of the full commitment and resolves the variable that matters most.",
      "The review covered only what firms publish. Some firms may offer pilots on request; the finding is that it is rarely presented as a standard part of the engagement or priced in advance.",
    ],
    implications: [
      "Before engaging any adviser, ask which numbers in the recommendation are verified and which are assumed.",
      "Insist that the largest unknown is tested at small scale before the full commitment, and that the test has a budget and a deadline.",
      "Agree the stop rule in writing before signing. A threshold set after the money is spent is rarely enforced.",
      "Prefer fixed fees that do not vary with the answer, and confirm the adviser takes no commissions from lenders, landlords or vendors.",
    ],
    sources: [
      { label: "AYAM Strategies review of 31 advisory firms in 10 countries, October 2026 (30 of 31)." },
      { label: "Source Global Research, “Measuring value”", url: "https://sourceglobalresearch.com/market-update/measuring-value" },
      { label: "Business Matters, reporting a Zeqr survey of small businesses", url: "https://bmmagazine.co.uk/news/small-businesses-spend-over-60-billion-year-accessing-expert-consultants/" },
    ],
  },
  {
    slug: "verified-estimate-unknown",
    published: true,
    type: "Decision playbook",
    topics: ["Operations", "Evidence"],
    geography: "Any market",
    methodology: "A method note. The exhibit uses a fictional decision model to show how labels distribute; it is not client data.",
    category: "Operations",
    title: "Verified, Estimate, Unknown: Labeling the Numbers Behind a Decision",
    dek: "A simple evidence discipline that shows owners — and their lenders and partners — which figures a recommendation actually rests on.",
    author,
    date: "2026-10-21",
    readTime: "7 min read",
    executiveSummary:
      "Most business plans present every number with the same confidence. A rent figure copied from a signed lease sits beside a demand forecast that is little more than a hope, in the same font and the same table. Labeling each figure by the strength of its evidence is the fastest way to make a decision model honest and to identify what must be tested before a commitment is made.",
    keyFindings: [
      "Decisions usually turn on two or three figures; the rest of the model is context.",
      "The figures that drive the answer are disproportionately likely to be estimates or unknowns.",
      "Labeling forces a choice for every unknown: test it, protect against it, or accept it explicitly.",
    ],
    framework: {
      title: "The three evidence labels",
      intro: "Each number in an AYAM model carries one of three labels, with a note on its source.",
      steps: [
        { name: "Verified", text: "Checked against a source document — a lease, a lender's offer, invoices, timesheets." },
        { name: "Estimate", text: "A reasoned judgment from comparable data. The reasoning is shown so it can be challenged." },
        { name: "Unknown", text: "Not yet knowable from existing information. If it drives the answer, it becomes the subject of a test." },
      ],
    },
    exhibit: {
      title: "Figures in a sample decision model, by evidence label",
      unit: "figures",
      data: [
        { label: "Verified", value: 9 },
        { label: "Estimate", value: 6 },
        { label: "Unknown", value: 3 },
      ],
      source: "Illustrative model for a fictional business. Not client data.",
      illustrative: true,
    },
    analysis: [
      "In the illustrative model above, half of the figures are verified — yet the recommendation depends mainly on the three unknowns. That pattern is typical: the numbers that are easiest to confirm are rarely the ones that decide the outcome.",
      "Labels also change the conversation with lenders and partners. A plan that openly marks its unknowns, and shows how each will be tested, is more credible than one that presents every projection as fact.",
    ],
    implications: [
      "Ask for every number in a proposal to be labeled by its evidence, with the source named.",
      "Identify the two or three figures the decision turns on, and check their labels first.",
      "Treat any unknown that drives the answer as the first thing to test, not the last.",
    ],
  },
  {
    slug: "the-stop-rule",
    published: true,
    type: "Decision playbook",
    topics: ["Growth", "Risk"],
    geography: "Any market",
    methodology: "A method note. The exhibit uses fictional weekly figures to show how a written threshold settles a test.",
    category: "Growth",
    title: "The Stop Rule: Deciding in Advance When to Walk Away",
    dek: "Expansion tests fail quietly when no one agreed what failure looked like. A written threshold, set before the money is spent, protects the decision from hindsight.",
    author,
    date: "2026-10-07",
    readTime: "6 min read",
    executiveSummary:
      "Once a business has invested in a new site, product or channel, every week of weak results is easy to explain away. A stop rule — a specific, measurable threshold agreed before the commitment, with a date attached — removes that ambiguity. It turns a test into a decision rather than a sunk cost.",
    keyFindings: [
      "A useful stop rule names one metric, one threshold and one date.",
      "Rules set after results arrive tend to move to accommodate those results.",
      "A stop rule is also a go rule: meeting the threshold gives the confidence to commit fully.",
    ],
    framework: {
      title: "Writing a stop rule",
      intro: "Four elements make a stop rule enforceable.",
      steps: [
        { name: "Metric", text: "The single number that best represents whether the commitment is working — customers, utilization, cost to acquire." },
        { name: "Threshold", text: "The level below which the case no longer holds, derived from the break-even analysis." },
        { name: "Date", text: "When the metric is read. Long enough to be fair, short enough to limit losses." },
        { name: "Action", text: "What happens if the threshold is missed: stop, scale back or change course — written down in advance." },
      ],
    },
    exhibit: {
      title: "New customers per week during an eight-week site test",
      unit: "customers",
      data: [
        { label: "Wk 1", value: 22 },
        { label: "Wk 2", value: 31 },
        { label: "Wk 3", value: 38 },
        { label: "Wk 4", value: 41 },
        { label: "Wk 5", value: 47 },
        { label: "Wk 6", value: 52 },
        { label: "Wk 7", value: 58 },
        { label: "Wk 8", value: 64 },
      ],
      reference: { value: 60, label: "Stop rule: 60 by week 8" },
      source: "Illustrative figures for a fictional business. Not client data.",
      illustrative: true,
    },
    analysis: [
      "In the illustration, weekly customers cross the agreed threshold of 60 in week 8. Because the rule was written before the test began, the result is a clear go rather than a debate.",
      "Had the line flattened at 45, the same rule would have stopped the expansion with only the cost of the test spent — not the full lease and fit-out.",
    ],
    implications: [
      "Before any expansion, write down the metric, threshold, date and action — and share it with whoever will make the call.",
      "Derive the threshold from break-even arithmetic, not from what feels achievable.",
      "Read the result on the agreed date, and act on it.",
    ],
  },
  {
    slug: "carrying-the-loan-in-a-slow-month",
    published: true,
    type: "Business brief",
    topics: ["Finance & Capital", "Cash"],
    geography: "Any market",
    methodology: "A method note. The exhibit uses a fictional business's monthly cash to show why annual coverage can hide monthly shortfalls.",
    category: "Finance & Capital",
    title: "Can the Business Carry the Loan in Its Slowest Month?",
    dek: "Lenders approve on averages. Owners repay in specific months. Testing debt service against the seasonal cash pattern prevents a sound investment from becoming a cash crisis.",
    author,
    date: "2026-09-23",
    readTime: "7 min read",
    executiveSummary:
      "An equipment or expansion loan is usually assessed on annual figures: total savings or returns against total repayments. But repayments are monthly and fixed, while cash inflows are seasonal. A loan that is comfortably affordable on an annual basis can leave the business short in its two or three weakest months. The right question is whether cash after the payment stays positive in every month, with a buffer.",
    keyFindings: [
      "Annual coverage ratios can hide monthly shortfalls in seasonal businesses.",
      "Savings funded by the loan often take months to arrive, while repayments begin immediately.",
      "Sizing the loan to the slowest month, not the average, usually changes the answer more than the interest rate does.",
    ],
    framework: {
      title: "Slow-month coverage test",
      intro: "Four steps to test whether a business can carry a new monthly payment.",
      steps: [
        { name: "Map the year", text: "Monthly operating cash for the last 12–24 months, before the new payment." },
        { name: "Add the payment", text: "Subtract the fixed repayment from every month, from the first due date." },
        { name: "Phase the benefit", text: "Add the savings or returns the loan funds — on a realistic ramp, not from day one." },
        { name: "Read the low point", text: "If any month falls below the agreed buffer, resize the loan or change its timing." },
      ],
    },
    exhibit: {
      title: "Monthly cash after a new loan payment",
      unit: "thousand, after payment",
      data: [
        { label: "Jan", value: -1.2 },
        { label: "Feb", value: -0.6 },
        { label: "Mar", value: 1.4 },
        { label: "Apr", value: 2.8 },
        { label: "May", value: 3.6 },
        { label: "Jun", value: 4.1 },
        { label: "Jul", value: 3.9 },
        { label: "Aug", value: 3.2 },
        { label: "Sep", value: 2.4 },
        { label: "Oct", value: 1.8 },
        { label: "Nov", value: 0.9 },
        { label: "Dec", value: 2.2 },
      ],
      source: "Illustrative figures for a fictional business. Not client data.",
      illustrative: true,
    },
    analysis: [
      "The illustrative business is cash-positive for the year after the new payment, but January and February fall below zero. On annual figures the loan looks affordable; on monthly figures it requires a credit line or a smaller loan.",
      "Options include a lower principal, a seasonal repayment schedule, or delaying the drawdown so the funded savings are flowing before the first slow month.",
    ],
    implications: [
      "Always model a new loan against monthly, not annual, cash.",
      "Agree a minimum cash buffer before applying, and size the loan to protect it.",
      "Treat the timing of the funded benefit as an estimate unless it is contractually secured.",
    ],
  },
  {
    slug: "raising-prices-without-losing-the-right-customers",
    published: true,
    type: "Business brief",
    topics: ["Pricing", "Margin"],
    geography: "Any market",
    methodology: "A method note. The exhibit uses fictional figures; the shape of the curve differs for every business.",
    category: "Pricing",
    title: "Raising Prices Without Losing the Customers You Want",
    dek: "Cost inflation makes price increases unavoidable for many owners. The question is how much, for whom, and in how many steps.",
    author,
    date: "2026-09-09",
    readTime: "6 min read",
    executiveSummary:
      "Owners tend to underestimate how much margin a modest price increase recovers and overestimate how many customers it will cost. A structured review — cost movement, customer sensitivity from past changes, and profit per sale after expected churn — usually supports a staged increase with a written rollback trigger.",
    keyFindings: [
      "Small price increases often recover more profit than equivalent volume growth.",
      "The customers most likely to leave are often the least profitable to serve.",
      "Staging an increase in two steps limits downside and produces data for the second step.",
    ],
    framework: {
      title: "Price change review",
      intro: "Four questions determine whether, and how, to change prices.",
      steps: [
        { name: "Cost movement", text: "How much input costs have risen, verified from invoices." },
        { name: "Sensitivity", text: "How customers responded to past changes, by segment." },
        { name: "Profit per sale", text: "Margin after the expected loss of customers, under base and downside cases." },
        { name: "Rollback trigger", text: "The repeat-order decline that would trigger a partial rollback, and when it is measured." },
      ],
    },
    exhibit: {
      title: "Change in total gross profit by size of price increase, after expected customer loss",
      unit: "% change in gross profit",
      data: [
        { label: "+0%", value: 0 },
        { label: "+3%", value: 4.1 },
        { label: "+6%", value: 6.3 },
        { label: "+9%", value: 5.2 },
        { label: "+12%", value: 1.8 },
      ],
      source: "Illustrative figures for a fictional business. Not client data.",
      illustrative: true,
    },
    analysis: [
      "In the illustration, profit peaks around a 6% increase; beyond that, expected customer loss outweighs the higher margin. The optimal point differs for every business, which is why sensitivity is estimated from the owner's own history where possible.",
      "A two-step increase — for example 3% now and 3% after six weeks — allows the second step to be cancelled if repeat orders fall past the agreed trigger.",
    ],
    implications: [
      "Calculate profit per sale after expected churn before deciding the size of an increase.",
      "Segment customers; a uniform increase is rarely optimal.",
      "Write the rollback trigger down before the first step is announced.",
    ],
  },
];

export const PUBLISHED_ARTICLES = articles.filter((a) => a.published);

export function getArticle(slug: string) {
  return PUBLISHED_ARTICLES.find((a) => a.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
