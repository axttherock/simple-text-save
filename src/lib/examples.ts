// Illustrative decision examples (not clients), shown in the home hero and on the decision guides.
export type Tag = "v" | "e" | "u";
export type ExRow = { label: string; value: string; tag: Tag; note: string };
export type Example = { q: string; rows: ExRow[]; stop: string; stopNote: string; answer: string };
export const TAG_NAME: Record<Tag, string> = { v: "Verified", e: "Estimate", u: "Unknown" };

export const EXAMPLES: Example[] = [
  {
    q: "Should I open a second location?",
    rows: [
      { label: "Monthly rent", value: "4,200 / month", tag: "v", note: "Confirmed from the lease." },
      { label: "Break-even month", value: "Month 9", tag: "e", note: "The month the new place starts paying for itself. This is our best guess." },
      { label: "Local demand", value: "—", tag: "u", note: "Not proven yet, so we test it first." },
    ],
    stop: "Under 60 customers by week 8",
    stopNote: "If fewer than 60 customers by week 8, stop and save your money.",
    answer: "Answer: Go, but start with a small test.",
  },
  {
    q: "Should I raise my prices by 8%?",
    rows: [
      { label: "Supplier costs", value: "Up 11% this year", tag: "v", note: "Checked against your last 12 months of invoices." },
      { label: "Customers who may leave", value: "About 1 in 20", tag: "e", note: "Our best guess from your past price changes." },
      { label: "Profit per sale", value: "Up about 6%", tag: "e", note: "What you keep after costs, even if a few customers leave." },
    ],
    stop: "Repeat orders fall by more than 10%",
    stopNote: "If repeat orders drop by more than 10% in 6 weeks, roll part of the increase back.",
    answer: "Answer: Go. Raise prices in two steps.",
  },
  {
    q: "Should I hire another full-time person?",
    rows: [
      { label: "Owner overtime", value: "15 hours / week", tag: "v", note: "Counted from your own time records." },
      { label: "Yearly cost of the hire", value: "48,000", tag: "v", note: "Pay plus taxes and benefits, from real quotes." },
      { label: "Extra sales they bring", value: "—", tag: "u", note: "Not known yet. A part-time trial will show it." },
    ],
    stop: "Trial does not cover its cost by month 3",
    stopNote: "If the part-time trial does not pay for itself in 3 months, do not hire full time.",
    answer: "Answer: Wait. Try part-time help first.",
  },
  {
    q: "Should I switch to a new supplier because of import costs?",
    rows: [
      { label: "Current price rise", value: "Up 18%", tag: "v", note: "Taken from your supplier's latest price list." },
      { label: "New supplier's price", value: "9% cheaper", tag: "e", note: "From one written quote, before shipping changes." },
      { label: "Quality and on-time delivery", value: "—", tag: "u", note: "Not proven yet. A small trial order will tell us." },
    ],
    stop: "More than 1 late or faulty order in the trial",
    stopNote: "If the trial order arrives late or faulty more than once, stay with your current supplier.",
    answer: "Answer: Wait. Place one small trial order first.",
  },
  {
    q: "Should I take a loan to buy new equipment?",
    rows: [
      { label: "Loan payment", value: "2,900 / month", tag: "v", note: "From the lender's written offer at today's rate." },
      { label: "Monthly savings", value: "1,700 / month", tag: "e", note: "Lower running costs and less waste. Our best guess." },
      { label: "Cash in a slow month", value: "Short by 1,200", tag: "e", note: "In your slowest month, the payment would leave you short." },
    ],
    stop: "Savings must cover the payment",
    stopNote: "If savings cannot cover the monthly payment, do not sign up for the loan.",
    answer: "Answer: Stop. Not at this loan size.",
  },
];
