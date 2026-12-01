// Decision Navigator rules (master plan §11). Deterministic: the same answers always give the same result. No AI.
// Every visible string here has a translation in src/lib/i18n/dict/*.json, so keep each phrase a whole sentence.

export type DecisionId = "lease" | "expansion" | "hire" | "loan" | "pricing" | "purchase" | "acquisition" | "product";
export type SizeId = "s" | "m" | "l" | "xl";
export type TimingId = "now" | "quarter" | "year" | "open";

export const NAV_DECISIONS: { id: DecisionId; label: string; capability: string; tool: { href: string; label: string }; guide?: string; research: string; variables: string[]; missing: string[] }[] = [
  {
    id: "lease", label: "Sign or renew a lease", capability: "financial-analysis",
    tool: { href: "/break-even", label: "Break-even calculator" }, guide: "should-i-sign-this-lease", research: "carrying-the-loan-in-a-slow-month",
    variables: ["The sales the site must make each month to cover rent and fit-out.", "The cost of leaving early if trading falls short."],
    missing: ["Demand at this location, from your own figures or a small test.", "The landlord's exact terms on break clauses."],
  },
  {
    id: "expansion", label: "Open a new location or enter a new market", capability: "growth",
    tool: { href: "/decision-lab/expansion", label: "Expansion feasibility calculator" }, guide: "should-i-open-a-second-location", research: "the-stop-rule",
    variables: ["Revenue the new site needs just to cover its own fixed costs.", "How much of its revenue is really new, not moved from existing sites."],
    missing: ["Proof of demand in the new area.", "Your true gross margin by site."],
  },
  {
    id: "hire", label: "Make a key hire", capability: "operations",
    tool: { href: "/decision-lab/hiring", label: "Hiring feasibility calculator" }, guide: "should-i-hire-full-time", research: "verified-estimate-unknown",
    variables: ["The gross profit the role must add each month to cover its cost.", "How long until the hire is fully productive."],
    missing: ["Signed work the hire would serve.", "Hours the role would free up, measured over a few weeks."],
  },
  {
    id: "loan", label: "Take a loan or financing", capability: "financial-analysis",
    tool: { href: "/decision-lab/cash-runway", label: "Cash runway calculator" }, guide: "should-i-take-a-business-loan", research: "carrying-the-loan-in-a-slow-month",
    variables: ["Cash left after the payment in your slowest month.", "When the savings or returns the loan funds really start."],
    missing: ["Twelve months of monthly cash in and out.", "The lender's written terms."],
  },
  {
    id: "pricing", label: "Change prices", capability: "pricing",
    tool: { href: "/decision-lab/pricing-impact", label: "Pricing impact simulator" }, guide: "should-i-raise-my-prices", research: "raising-prices-without-losing-the-right-customers",
    variables: ["The most volume you can lose before a price rise stops paying.", "Which customers are most likely to leave, and whether that matters."],
    missing: ["How customers reacted to past price changes.", "Variable cost per unit, by product."],
  },
  {
    id: "purchase", label: "Buy equipment or switch supplier", capability: "operations",
    tool: { href: "/break-even", label: "Break-even calculator" }, guide: "should-i-switch-suppliers", research: "verified-estimate-unknown",
    variables: ["How fast the purchase pays back under a realistic case.", "The quality and delivery risk of the new option."],
    missing: ["A written quote with delivery terms.", "Results from a small trial order or pilot."],
  },
  {
    id: "acquisition", label: "Buy a business or a client book", capability: "acquisition-analysis",
    tool: { href: "/decision-lab/cash-runway", label: "Cash runway calculator" }, guide: "should-i-take-a-business-loan", research: "before-the-big-spend",
    variables: ["Cash the business generates after a fair salary for whoever runs it.", "Whether it can carry the purchase payments in a slow month."],
    missing: ["The seller's last two to three years of results.", "How much revenue depends on the seller or a few customers."],
  },
  {
    id: "product", label: "Launch a new product or service", capability: "strategy",
    tool: { href: "/decision-lab/pricing-impact", label: "Pricing impact simulator" }, research: "the-stop-rule",
    variables: ["How much of the new revenue is really new, not moved from what you sell today.", "The price at which buyers still say yes."],
    missing: ["Evidence that buyers will pay, from a small paid test.", "The time each sale or customer takes to serve."],
  },
];

export const NAV_SIZES: { id: SizeId; label: string; step: string }[] = [
  { id: "s", label: "Under 10k", step: "At this size a free tool is usually enough. Run the numbers and write down a stop rule." },
  { id: "m", label: "10k–50k", step: "Run the numbers, then test the riskiest one small before you sign." },
  { id: "l", label: "50k–250k", step: "Worth an independent check before you sign: a written go, wait or stop." },
  { id: "xl", label: "250k+", step: "Worth an independent check before you sign: a written go, wait or stop." },
];

export const NAV_TIMINGS: { id: TimingId; label: string; step: string }[] = [
  { id: "now", label: "Within 2 weeks", step: "Short on time: focus on the one number that decides it. If you cannot check it before the deadline, ask for more time or a smaller first commitment." },
  { id: "quarter", label: "Within 3 months", step: "Enough time for a full review before you sign." },
  { id: "year", label: "Within a year", step: "Enough time to run a small test first, before the full commitment." },
  { id: "open", label: "No fixed date", step: "Set a decision date. Open-ended decisions drift." },
];

export function navigate(decision: DecisionId, size: SizeId, timing: TimingId) {
  const d = NAV_DECISIONS.find((x) => x.id === decision)!;
  return {
    decision: d,
    steps: [NAV_SIZES.find((s) => s.id === size)!.step, NAV_TIMINGS.find((t) => t.id === timing)!.step],
  };
}

// Hand-off to the consultation form (only after the visitor ticks the consent box).
export const NAVIGATOR_KEY = "ayam_navigator";
export const NAVIGATOR_EVENT = "ayam:navigator";
