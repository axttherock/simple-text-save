export const AYI_CALCULATORS = [
  {
    slug: "should-i-buy-this",
    iconSrc: "/images/icons/should-i-buy-this.png",
    title: "Should I buy this?",
    description: "See whether a purchase is likely to earn enough to justify its cost and risk.",
  },
  {
    slug: "can-i-safely-borrow",
    iconSrc: "/images/icons/can-i-safely-borrow.png",
    title: "Can I safely borrow for this?",
    description: "Check whether the payment fits a slow week and the loan fits the thing's useful life.",
  },
  {
    slug: "safe-take-home",
    iconSrc: "/images/icons/safe-take-home.png",
    title: "What can I actually take home this month?",
    description: "Keep bills, next month's stock, loan payments, and a tax reserve covered first.",
  },
  {
    slug: "who-else-does-this-affect",
    iconSrc: "/images/icons/who-else-does-this-affect.png",
    title: "Who else does this affect?",
    description: "Look around the full circle of people, paperwork, and promises touched by a decision.",
  },
  {
    slug: "eggs-in-one-basket",
    iconSrc: "/images/icons/eggs-in-one-basket.png",
    title: "Are all my eggs in one basket?",
    description: "See how much of your income depends on one customer, place, or selling channel.",
  },
  {
    slug: "was-that-a-lucky-day",
    iconSrc: "/images/icons/was-that-a-lucky-day.png",
    title: "Was that just a lucky day?",
    description: "Compare your best day with a normal one before planning stock or prices around it.",
  },
  {
    slug: "sell-or-keep-pushing",
    iconSrc: "/images/icons/sell-or-keep-pushing.png",
    title: "Should I sell, or keep pushing?",
    description: "Put the offer beside what continuing could earn, without ignoring your own energy.",
  },
  {
    slug: "focus-finder",
    iconSrc: "/images/icons/focus-finder.png",
    title: "Focus Finder",
    description: "Find which customers or product lines are driving most of your revenue.",
  },
  {
    slug: "valuation-estimator",
    iconSrc: "/images/icons/valuation-estimator.png",
    title: "Valuation Estimator",
    description: "Estimate a directional business-value range from sourced, transparent multiples.",
  },
] as const;

export type AyiCalculatorSlug = (typeof AYI_CALCULATORS)[number]["slug"];
export type AyiCalculatorDefinition = (typeof AYI_CALCULATORS)[number];

export function isAyiCalculatorSlug(value: string): value is AyiCalculatorSlug {
  return AYI_CALCULATORS.some((calculator) => calculator.slug === value);
}

export function getAyiCalculator(slug: AyiCalculatorSlug): AyiCalculatorDefinition {
  return AYI_CALCULATORS.find((calculator) => calculator.slug === slug)!;
}
