// Month-by-month break-even check for one commitment (lease, hire, loan, purchase, new location).
// Sales ramp up in a straight line to the full monthly figure, then hold. A slow case cuts sales by 30%.
export type BreakEvenInput = {
  upfront: number; // one-time cost before the first month
  monthlyCost: number; // new fixed cost every month (rent, salary, loan payment)
  monthlySales: number; // extra sales per month once at full speed
  margin: number; // share of each sale kept after direct costs, 0–1
  rampMonths: number; // months to reach full sales (1 = straight away)
  cushion?: number; // cash the owner can put aside for this, optional
};

export type BreakEvenCase = {
  breakEvenMonth: number | null; // first month the running total turns positive, null if not within HORIZON
  cashNeeded: number; // deepest point of the running total, as a positive number
};

export type Verdict = "go" | "wait" | "stop";

export type BreakEvenResult = {
  monthlyProfit: number; // per month at full speed
  salesToCover: number; // monthly sales needed just to cover the new monthly cost
  base: BreakEvenCase;
  slow: BreakEvenCase;
  verdict: Verdict;
  reason: string;
};

export const HORIZON = 36;
export const SLOW_FACTOR = 0.7;

function run(input: BreakEvenInput, salesFactor: number): BreakEvenCase {
  const ramp = Math.max(1, Math.round(input.rampMonths));
  let total = -input.upfront;
  let lowest = total;
  let breakEvenMonth: number | null = null;
  for (let m = 1; m <= HORIZON; m++) {
    const sales = input.monthlySales * salesFactor * Math.min(1, m / ramp);
    const profit = sales * input.margin - input.monthlyCost;
    total += profit;
    lowest = Math.min(lowest, total);
    // Paid back once the running total is positive and the month itself is not losing money
    if (breakEvenMonth === null && total >= 0 && profit >= 0) breakEvenMonth = m;
  }
  return { breakEvenMonth, cashNeeded: Math.max(0, -lowest) };
}

export function breakEven(input: BreakEvenInput): BreakEvenResult {
  const monthlyProfit = input.monthlySales * input.margin - input.monthlyCost;
  const salesToCover = input.margin > 0 ? input.monthlyCost / input.margin : Infinity;
  const base = run(input, 1);
  const slow = run(input, SLOW_FACTOR);
  const short = input.cushion !== undefined && input.cushion > 0 && base.cashNeeded > input.cushion;

  let verdict: Verdict;
  let reason: string;
  if (monthlyProfit <= 0) {
    verdict = "stop";
    reason = "Even at full speed, this loses money every month. The numbers would need to change before it can pay back.";
  } else if (base.breakEvenMonth === null) {
    verdict = "stop";
    reason = `On these numbers it does not pay for itself within ${HORIZON / 12} years.`;
  } else if (short) {
    verdict = "wait";
    reason = "It can pay back, but it needs more cash than you have set aside. Start smaller or line up more cash first.";
  } else if (slow.breakEvenMonth === null) {
    verdict = "wait";
    reason = "It works on your numbers, but not if sales come in 30% lower. Test the sales figure before you commit.";
  } else if (base.breakEvenMonth > 24) {
    verdict = "wait";
    reason = "It pays back, but slowly. A small test first would show whether the sales figure is real.";
  } else {
    verdict = "go";
    reason = "It looks workable on these numbers, even with slower sales. Test your biggest guess before signing.";
  }
  return { monthlyProfit, salesToCover, base, slow, verdict, reason };
}
