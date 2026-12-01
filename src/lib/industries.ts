// Industry pages. One template renders every page (src/routes/industries/$slug.tsx).
// These describe how AYAM approaches decisions in each sector. They do not claim sector experience:
// related analyses appear only where a published Our Work item exists (src/lib/our-work.ts).
// The "scenario" on each page is illustrative and labeled as such.

export type Industry = {
  slug: string;
  name: string;
  overview: string;
  challenges: string[];
  decisions: string[];
  metrics: string[];
  capabilities: string[];
  guides: string[];
  calculator?: boolean;
  scenario: { q: string; checkFirst: string; test: string; stop: string };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "healthcare-dental",
    name: "Healthcare and dental practices",
    overview: "Practices make capacity decisions (chairs, rooms, clinicians, opening hours) where the cost is fixed and the demand is uneven by hour and day.",
    challenges: ["Utilisation that varies sharply by hour and day", "Clinician hiring that takes longer than planned", "Insurance billing delays that slow cash"],
    decisions: ["Add a chair or room, or extend opening hours", "Hire an associate or hygienist", "Open a second location", "Buy or lease major equipment"],
    metrics: ["Chair or room utilisation by hour", "No-show rate", "Revenue per visit", "Days to collect insurance payments"],
    capabilities: ["operations", "financial-analysis", "growth"],
    guides: ["should-i-hire-full-time", "should-i-sign-this-lease"],
    calculator: true,
    scenario: {
      q: "Add a second hygiene chair, or extend opening hours?",
      checkFirst: "How full the current chair is, by hour and day.",
      test: "Open extra evening slots for a set number of weeks before buying a chair.",
      stop: "If evening slots stay well under half full, keep one chair.",
    },
  },
  {
    slug: "professional-services",
    name: "Professional services",
    overview: "Firms sell expert hours, so growth decisions are really capacity and pricing decisions: who to hire, what to charge, and which clients to keep.",
    challenges: ["Owner time as the bottleneck", "Hiring ahead of signed work", "Fee models that do not match the work"],
    decisions: ["Hire a senior professional", "Change the fee model (fixed, retainer, success fee)", "Raise prices or release small clients", "Invest in a new service line"],
    metrics: ["Hours per client per month", "Effective rate per hour", "Utilisation", "Client concentration"],
    capabilities: ["operations", "pricing", "strategy"],
    guides: ["should-i-hire-full-time", "should-i-raise-my-prices"],
    scenario: {
      q: "Hire a second full-time professional to take on more clients?",
      checkFirst: "Hours per client each month, and the clients turned away.",
      test: "Take on a small batch of new clients with contract help for a few months.",
      stop: "If the new clients do not cover the contract cost by the agreed date, do not hire.",
    },
  },
  {
    slug: "manufacturing",
    name: "Manufacturing and production",
    overview: "Producers commit to capacity (lines, shifts, equipment) years ahead of demand. What each unit earns depends on the mix of products and channels filling that capacity.",
    challenges: ["Filling new capacity at a good price", "Working capital tied up in stock and receivables", "Supplier and input-cost volatility"],
    decisions: ["Add a production line or shift", "Buy or lease equipment", "Change the product or channel mix", "Switch suppliers"],
    metrics: ["Capacity utilisation", "Contribution per unit by product and channel", "Changeover time", "Days of inventory and receivables"],
    capabilities: ["operations", "pricing", "financial-analysis"],
    guides: ["should-i-switch-suppliers", "should-i-take-a-business-loan"],
    calculator: true,
    scenario: {
      q: "Run a second shift to meet a large new order?",
      checkFirst: "Contribution per unit on the new order compared with today's mix.",
      test: "Run the shift for a fixed number of weeks on the confirmed portion of the order.",
      stop: "If the shift's contribution does not cover its added cost by the review date, stop it.",
    },
  },
  {
    slug: "construction-hvac",
    name: "Construction and HVAC",
    overview: "Contractors and service firms carry cash gaps between costs and payments, and grow through vans, crews and larger contracts.",
    challenges: ["Cash needed before the first payment", "Retainage held until completion", "Skilled labour that is hard to hire in time"],
    decisions: ["Bid for a contract larger than any before", "Add vans and technicians", "Take on equipment finance", "Expand into a new service area"],
    metrics: ["Margin on recent jobs", "Revenue per van or crew per week", "Callback rate", "Peak cash gap"],
    capabilities: ["financial-analysis", "operations", "growth"],
    guides: ["should-i-take-a-business-loan", "should-i-hire-full-time"],
    calculator: true,
    scenario: {
      q: "Bid for a contract much bigger than our largest job?",
      checkFirst: "Margins on recent jobs, not just revenue, and the cash needed before the first payment.",
      test: "Price it with a written cash plan and a partner for the riskiest scope.",
      stop: "If the cash gap is bigger than the credit line, do not bid alone.",
    },
  },
  {
    slug: "retail-consumer",
    name: "Retail and consumer brands",
    overview: "Consumer businesses grow through stores, channels and advertising, where the cost to win a customer and the margin after returns decide the outcome.",
    challenges: ["Rising cost to win a customer", "Channel mix that dilutes price", "New stores that move sales rather than add them"],
    decisions: ["Open a new store or location", "Increase advertising spend", "Enter a new channel or market", "Raise prices"],
    metrics: ["Cost to win a customer", "Repeat-purchase rate", "Margin after shipping and returns", "Sales per square foot or per store"],
    capabilities: ["growth", "pricing", "data-analytics"],
    guides: ["should-i-open-a-second-location", "should-i-raise-my-prices"],
    calculator: true,
    scenario: {
      q: "Increase advertising spend for the holiday season?",
      checkFirst: "The cost to win one customer at today's spend.",
      test: "Raise spend in one channel for a few weeks before scaling.",
      stop: "If the cost to win a customer rises past the agreed limit, scale back.",
    },
  },
  {
    slug: "technology-saas",
    name: "Technology and software",
    overview: "Software businesses decide how to sell (product-led or sales-led), what to charge and which market to enter, often with limited runway.",
    challenges: ["Long sales cycles consuming cash", "Pricing models that do not match how customers buy", "Unproven willingness to pay"],
    decisions: ["Hire a sales team", "Launch a new tier or product", "Change the pricing model", "Enter a new market"],
    metrics: ["Trial-to-paid rate", "Churn", "Months to earn back acquisition cost", "Runway"],
    capabilities: ["strategy", "pricing", "decision-assurance"],
    guides: ["should-i-hire-full-time", "should-i-raise-my-prices"],
    scenario: {
      q: "Hire a sales team, or keep growing through the product alone?",
      checkFirst: "Where today's paying customers come from.",
      test: "One contract seller for a fixed period, working only on warm trials.",
      stop: "If deals do not cover the seller's cost by the end of the period, stop.",
    },
  },
  {
    slug: "logistics-distribution",
    name: "Logistics and distribution",
    overview: "Distributors and logistics operators commit to vehicles, space and contracts while their customers' volumes move with the season and the economy.",
    challenges: ["Customer concentration", "Fuel and labour cost swings", "Contracts that shift currency or delay risk onto the operator"],
    decisions: ["Add vehicles or warehouse space", "Take on a large new customer", "Change contract terms", "Switch carriers or suppliers"],
    metrics: ["Revenue and margin per route or customer", "Share of revenue from the largest customer", "Utilisation of vehicles and space", "Days to collect"],
    capabilities: ["financial-analysis", "operations", "pricing"],
    guides: ["should-i-switch-suppliers", "should-i-take-a-business-loan"],
    scenario: {
      q: "Take on a customer who would be a third of revenue?",
      checkFirst: "Margin on that customer after the extra capacity it needs.",
      test: "Agree a fixed-term trial volume before committing to new vehicles or space.",
      stop: "If margin on the trial volume falls below the agreed floor, do not expand for it.",
    },
  },
  {
    slug: "hospitality",
    name: "Hospitality and food service",
    overview: "Restaurants, cafés and bakeries grow site by site. The production model and the labour per trading hour are copied at every new location.",
    challenges: ["Rising wage floors", "Freshness across long trading hours", "New sites that dilute the original"],
    decisions: ["Open another site", "Centralise production", "Change opening hours", "Sign a new lease"],
    metrics: ["Labour cost per trading hour", "Sales per site per week", "Waste", "Months to pay back fit-out"],
    capabilities: ["operations", "growth", "financial-analysis"],
    guides: ["should-i-open-a-second-location", "should-i-sign-this-lease"],
    calculator: true,
    scenario: {
      q: "Open a third site this year?",
      checkFirst: "Weekly sales and labour cost per trading hour at the existing sites.",
      test: "Run a pop-up or extended hours at an existing site to test the new catchment.",
      stop: "If the test does not reach the agreed weekly sales, keep two sites.",
    },
  },
];

export const findIndustry = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
