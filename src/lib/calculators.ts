// Decision Lab calculators: pure, deterministic functions (tested in calculators.test.ts).
// Rules (master plan §12): no AI, no automatic GO / WAIT / STOP, and "unavailable" (null) instead of an invented value
// when the inputs cannot support a result. Money is currency-agnostic: the visitor uses one currency throughout.

export const HORIZON_MONTHS = 60;

export type Payback = {
  /** First month in which cumulative cash is back to zero or above and that month is not losing money; null = not within the horizon. */
  month: number | null;
  /** Deepest cumulative cash position before payback (a positive number = cash needed). */
  cashNeeded: number;
};

/** Cumulative-cash payback for an upfront cost followed by monthly net cash flows. */
export function payback(upfront: number, net: (month: number) => number, horizon = HORIZON_MONTHS): Payback {
  let cum = -upfront;
  let low = Math.min(0, cum);
  for (let m = 1; m <= horizon; m++) {
    const n = net(m);
    cum += n;
    low = Math.min(low, cum);
    if (cum >= 0 && n >= 0) return { month: m, cashNeeded: -low };
  }
  return { month: null, cashNeeded: -low };
}

/** Share of full productivity reached in month m with a linear ramp (0 ramp = full from month 1). */
export const ramp = (m: number, rampMonths: number) => (rampMonths <= 0 ? 1 : Math.min(1, m / rampMonths));

// ---------- Hiring feasibility ----------
export type HiringInput = {
  annualSalary: number;
  onCostPct: number; // employer taxes, benefits, tools, as % of salary
  hiringCost: number; // one-off: recruiting, equipment, training
  rampMonths: number; // months to full productivity
  monthlyGrossProfit: number; // gross profit the hire adds per month at full productivity
};

export function hiring(i: HiringInput) {
  const monthlyCost = (i.annualSalary * (1 + i.onCostPct / 100)) / 12;
  const netAtFull = i.monthlyGrossProfit - monthlyCost;
  const run = (gp: number, r: number) => payback(i.hiringCost, (m) => gp * ramp(m, r) - monthlyCost);
  return {
    monthlyCost,
    netAtFull,
    grossProfitNeeded: monthlyCost, // monthly gross profit at which the hire covers its own cost
    base: run(i.monthlyGrossProfit, i.rampMonths),
    // Downside: 30% less gross profit and a ramp-up half as long again.
    downside: run(i.monthlyGrossProfit * 0.7, Math.ceil(i.rampMonths * 1.5)),
  };
}

// ---------- Cash runway ----------
export type RunwayInput = {
  cash: number;
  monthlyRevenue: number;
  monthlyCosts: number;
  monthlyGrowthPct: number; // revenue change per month, can be negative
  buffer: number; // minimum cash you want to keep
};

/** Months until cash falls below the buffer; null = not within the horizon. */
export function runwayMonths(i: RunwayInput, revenueFactor = 1, horizon = HORIZON_MONTHS): number | null {
  let cash = i.cash;
  if (cash < i.buffer) return 0;
  for (let m = 1; m <= horizon; m++) {
    const rev = i.monthlyRevenue * revenueFactor * Math.pow(1 + i.monthlyGrowthPct / 100, m - 1);
    cash += rev - i.monthlyCosts;
    if (cash < i.buffer) return m;
  }
  return null;
}

export function runway(i: RunwayInput) {
  return {
    burnNow: i.monthlyCosts - i.monthlyRevenue, // positive = burning cash this month
    base: runwayMonths(i),
    downside: runwayMonths(i, 0.8), // revenue 20% lower throughout
    table: [1, 0.9, 0.8, 0.7].map((f) => ({ revenueFactor: f, months: runwayMonths(i, f) })),
  };
}

// ---------- Pricing impact ----------
export type PricingInput = {
  price: number;
  variableCost: number; // per unit
  monthlyUnits: number;
  priceChangePct: number;
  volumeChangePct: number; // expected change in units sold
};

export function pricing(i: PricingInput) {
  const newPrice = i.price * (1 + i.priceChangePct / 100);
  const origUnit = i.price - i.variableCost;
  const newUnit = newPrice - i.variableCost;
  const origContribution = i.monthlyUnits * origUnit;
  const contributionAt = (volPct: number) => i.monthlyUnits * (1 + volPct / 100) * newUnit;
  const valid = origUnit > 0 && newUnit > 0;
  // Price rise: the most volume you can lose before contribution falls below today's.
  const maxVolumeLoss = valid && newUnit > origUnit ? 1 - origUnit / newUnit : null;
  // Price cut: the extra volume needed just to stand still.
  const volumeNeeded = valid && newUnit < origUnit ? origUnit / newUnit - 1 : null;
  return {
    newPrice,
    origUnit,
    newUnit,
    origContribution,
    newContribution: valid ? contributionAt(i.volumeChangePct) : null,
    // Downside: volume 10 percentage points worse than expected.
    downsideContribution: valid ? contributionAt(i.volumeChangePct - 10) : null,
    maxVolumeLoss,
    volumeNeeded,
    table: valid ? [-30, -20, -10, 0, 10, 20].map((v) => ({ volumePct: v, contribution: contributionAt(v), change: contributionAt(v) - origContribution })) : [],
  };
}

// ---------- Expansion feasibility ----------
export type ExpansionInput = {
  upfront: number; // fit-out, equipment, deposits
  monthlyFixed: number; // rent, staff and other fixed costs of the new site
  monthlyRevenue: number; // at maturity
  grossMarginPct: number;
  rampMonths: number;
  cannibalisationPct: number; // share of the new site's revenue moved from existing sites
};

export function expansion(i: ExpansionInput) {
  const keep = (1 - i.cannibalisationPct / 100) * (i.grossMarginPct / 100);
  const run = (rev: number, r: number) => payback(i.upfront, (m) => rev * ramp(m, r) * keep - i.monthlyFixed);
  return {
    incrementalProfitAtMaturity: i.monthlyRevenue * keep - i.monthlyFixed,
    revenueNeeded: keep > 0 ? i.monthlyFixed / keep : null, // monthly revenue at which the site covers its fixed costs
    base: run(i.monthlyRevenue, i.rampMonths),
    downside: run(i.monthlyRevenue * 0.7, Math.ceil(i.rampMonths * 1.5)), // sales 30% lower, slower ramp
  };
}
