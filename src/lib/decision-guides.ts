// Plain-English guides for the decisions owners search for. Each one links to an illustrative example where one exists.
export type DecisionGuide = {
  slug: string;
  q: string;
  title: string;
  description: string;
  intro: string;
  numbers: string[];
  mistakes: string[];
  test: string;
  stop: string;
  example?: number; // index into EXAMPLES
  calculator: boolean;
  note?: string;
};

export const GUIDES: DecisionGuide[] = [
  {
    slug: "should-i-sign-this-lease",
    q: "Should I sign this lease?",
    title: "Should I sign this lease? What to check first",
    description:
      "Before signing a commercial lease, check the total cost of the space, the sales it needs each month, the cash to get there, and the cost of getting out early.",
    intro:
      "A lease is often the longest promise a small business makes. Before you sign, check that the space pays its way in a normal month, not just a busy one.",
    numbers: [
      "The total cost of the space: rent plus service charges, local taxes, insurance, fit-out, and any rent increases written into the lease.",
      "The sales the space needs each month to cover that cost, using the share of each sale you keep.",
      "How long until it is busy enough, and the cash you need to get there.",
      "What it costs to get out early: break clauses, personal guarantees and deposits.",
    ],
    mistakes: [
      "Looking at the rent and not the total cost of the space.",
      "Signing a personal guarantee without knowing the worst case.",
      "Choosing a long term for a lower rent, with no way out.",
    ],
    test: "Ask for a shorter first term, a break clause or a rent-free start. Or test demand in the area with a short-term space first.",
    stop: "Write down the monthly sales level that covers the space. If you are below it by an agreed month, use the break clause.",
    calculator: true,
    note: "This is not legal advice. Have a lawyer read the lease before you sign.",
  },
  {
    slug: "should-i-open-a-second-location",
    q: "Should I open a second location?",
    title: "Should I open a second location? The numbers that decide it",
    description:
      "How to decide on a second location: why the first one works, real demand in the new area, the full cost to open, and a small test before a long lease.",
    intro:
      "A second location can double what you earn, or drain the first one. The answer comes down to a few numbers you can check before you sign anything.",
    numbers: [
      "Why the first location works: how much comes from the place itself, and how much from you being there every day.",
      "Demand in the new area: real signs, such as customers already travelling to you from there.",
      "The full cost to open: fit-out, deposit, stock, hiring, and the months before it is busy.",
      "Whether the first location can carry the second through a slow start without missing bills.",
    ],
    mistakes: [
      "Assuming the new place will be as busy as the first from day one.",
      "Signing a long lease before testing demand.",
      "Forgetting that your time is now split, so the first location may slip.",
    ],
    test: "Run a pop-up, a market stall or a short-term space in the new area for a few weeks before signing a long lease.",
    stop: "Set a customer number before you start, such as a minimum count of paying customers by week 8. If you miss it, stop and keep the money.",
    example: 0,
    calculator: true,
  },
  {
    slug: "should-i-hire-full-time",
    q: "Should I hire another full-time person?",
    title: "Should I hire another full-time person? How to decide",
    description:
      "How to decide whether to hire full time: the full yearly cost, the hours the work takes today, what the hire brings in, and a trial before a permanent role.",
    intro:
      "Hiring is often the decision that frees an owner, and the one that strains cash the most. It helps to separate the work you need done from the person you need full time.",
    numbers: [
      "The full yearly cost: pay plus taxes, benefits, equipment and training time.",
      "The hours you or your team spend on the work today, from real records.",
      "The extra sales or saved costs the hire will bring, and how long before they are fully up to speed.",
      "How many slow months you could still cover the salary.",
    ],
    mistakes: [
      "Hiring for a busy season and keeping the cost all year.",
      "Counting your freed-up time as profit before deciding what you will do with it.",
      "Skipping a trial because it feels less committed.",
    ],
    test: "Use part-time help, a contractor or a fixed-term role for a few months before a permanent hire.",
    stop: "If the trial does not pay for itself within an agreed number of months, do not move to full time.",
    example: 2,
    calculator: true,
  },
  {
    slug: "should-i-take-a-business-loan",
    q: "Should I take a loan to buy new equipment?",
    title: "Should I take a business loan for equipment? What to check",
    description:
      "Before taking a business loan, check the monthly payment against your slowest month, what the loan earns or saves, and whether it outlasts what it pays for.",
    intro:
      "A loan is worth it when what it buys earns more than it costs, even in a slow month. The rate matters, but the payment in your worst month matters more.",
    numbers: [
      "The monthly payment, from the lender's written offer.",
      "What the loan earns or saves you each month, as an honest estimate.",
      "Your cash in the slowest month of the year, with the payment taken out.",
      "Whether the loan runs longer than the thing it pays for will last.",
    ],
    mistakes: [
      "Judging the loan on the interest rate alone.",
      "Paying off equipment for longer than it will last.",
      "Borrowing the full amount when a smaller loan would test the idea.",
    ],
    test: "Lease, rent or buy second-hand first, or borrow for one machine before a full upgrade.",
    stop: "If the savings or extra sales cannot cover the monthly payment, do not sign, or ask for a smaller loan.",
    example: 4,
    calculator: true,
  },
  {
    slug: "should-i-raise-my-prices",
    q: "Should I raise my prices?",
    title: "Should I raise my prices? How to decide without losing your best customers",
    description:
      "How to decide on a price increase: how much costs have risen, profit per sale before and after, how many customers could leave before it stops paying, and a staged test.",
    intro:
      "Many owners wait too long to raise prices, then do it all at once. The question is not whether some customers will leave, but whether you end up better off.",
    numbers: [
      "How much your costs have risen since your last price change.",
      "Profit per sale before and after the increase.",
      "How many customers could leave before the increase stops paying. You can lose a few and still come out ahead.",
      "Which customers are most likely to leave, and whether you want to keep them.",
    ],
    mistakes: [
      "Raising every price by the same amount, instead of starting where the value is clearest.",
      "Not telling regular customers ahead of time.",
      "Judging the result on one quiet week.",
    ],
    test: "Raise prices for new customers or one product line first, or raise them in two smaller steps.",
    stop: "Pick a warning sign in advance, such as repeat orders falling by more than a set share in six weeks. If it happens, roll part of the increase back.",
    example: 1,
    calculator: false,
  },
  {
    slug: "should-i-switch-suppliers",
    q: "Should I switch to a new supplier?",
    title: "Should I switch suppliers? The costs a cheaper quote hides",
    description:
      "Before switching suppliers, compare the full landed cost, quality and on-time delivery from a real order, minimum orders, and the cost of one late shipment.",
    intro:
      "A cheaper quote is easy to see. The costs of switching are harder to see: quality, delivery, minimum orders, and the time it takes to change.",
    numbers: [
      "The full landed cost: price plus shipping, duties and payment terms.",
      "Quality and on-time delivery, from a real order rather than a sample.",
      "Minimum orders, and how much cash they tie up in stock.",
      "What it costs you if one order arrives late or faulty.",
    ],
    mistakes: [
      "Comparing unit prices without shipping and duties.",
      "Ending the old supplier before the new one has delivered.",
      "Moving everything at once.",
    ],
    test: "Place one small trial order, or move a single product line first, while keeping your current supplier.",
    stop: "Decide in advance how many late or faulty orders you will accept in the trial. If it goes over, stay with your current supplier.",
    example: 3,
    calculator: false,
  },
];

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
