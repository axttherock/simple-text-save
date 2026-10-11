import { useEffect, useState } from "react";
import { canISafelyBorrow } from "@/lib/ayi/canISafelyBorrow";
import { eggsInOneBasket } from "@/lib/ayi/eggsInOneBasket";
import { calculateFocusFinder } from "@/lib/ayi/focusFinder";
import { luckyDay } from "@/lib/ayi/luckyDay";
import { safeTakeHome } from "@/lib/ayi/safeTakeHome";
import { sellOrKeepPushing, type EnergyLevel } from "@/lib/ayi/sellOrKeepPushing";
import { shouldIBuyThis } from "@/lib/ayi/shouldIBuyThis";
import type { AyiRiskLevel } from "@/lib/ayi/defaults";
import type { SourcedNumber } from "@/lib/ayi/types";
import { money } from "@/lib/ayi/validation";
import { whoElseDoesThisAffect, type AffectedGroup } from "@/lib/ayi/whoElseDoesThisAffect";
import { calculateValuation } from "@/lib/ayi/valuationEstimator";
import type { ValuationSector } from "@/lib/valuation/types";

type Mode = "calculate" | "test" | "talk";
type Slug =
  | "buy"
  | "borrow"
  | "take-home"
  | "price"
  | "bottleneck"
  | "trapped"
  | "keep"
  | "growth"
  | "who"
  | "eggs"
  | "lucky"
  | "sell"
  | "focus"
  | "value";

const QUESTIONS: { id: Slug; title: string; note: string }[] = [
  { id: "buy", title: "Can I afford to expand?", note: "A payback screen. The extra cash has to clear a required return." },
  {
    id: "borrow",
    title: "Can I safely borrow?",
    note: "Powered by institutional DSCR (debt service coverage ratio) modeling.",
  },
  { id: "take-home", title: "The true profit audit", note: "Cash left after bills, stock, the loan, and a tax reserve." },
  {
    id: "price",
    title: "What should I charge?",
    note: "Economic value to the customer. A screen, not a price list.",
  },
  {
    id: "bottleneck",
    title: "Where does the week get stuck?",
    note: "Find the one pile everything else waits on.",
  },
  {
    id: "trapped",
    title: "Where is the cash stuck?",
    note: "Margin, stock, and unpaid bills. Where the cash actually is.",
  },
  {
    id: "keep",
    title: "Are my customers worth winning?",
    note: "What it costs to win one, against what they are worth if they stay.",
  },
  {
    id: "growth",
    title: "What is the next move?",
    note: "Four moves, from the safest to the one that can miss.",
  },
  { id: "who", title: "Who else does this affect?", note: "The people, the paperwork, and the promises a decision touches." },
  {
    id: "eggs",
    title: "Eggs in one basket?",
    note: "Powered by a revenue-concentration screen.",
  },
  { id: "lucky", title: "Revenue stability check", note: "Earnings normalization. A peak day is not the year." },
  { id: "sell", title: "The exit readiness test", note: "Keep going, or sell, judged on the cash you can actually keep." },
  { id: "focus", title: "Where is the revenue?", note: "Which lines carry most of the book." },
  {
    id: "value",
    title: "What could it list for?",
    note: "A screening range from cash and a multiple. Not a full discounted-cash-flow appraisal.",
  },
];

const GROUPS: AffectedGroup[] = [
  { id: "employees", label: "Employees", checked: false, source: "user" },
  { id: "suppliers", label: "Suppliers", checked: false, source: "user" },
  { id: "rules", label: "Landlord, permits, or local rules", checked: false, source: "user" },
  { id: "family", label: "Family", checked: false, source: "user" },
  { id: "customers", label: "Regular customers", checked: false, source: "user" },
  { id: "insurance", label: "Insurance", checked: false, source: "user" },
  { id: "taxes", label: "Taxes or registration", checked: false, source: "user" },
];

const SECTORS: { id: ValuationSector; label: string }[] = [
  { id: "retail_ecommerce", label: "Retail" },
  { id: "food_beverage", label: "Food and drink" },
  { id: "professional_services", label: "Services" },
  { id: "software_saas", label: "Software" },
  { id: "manufacturing", label: "Making things" },
  { id: "agency_marketing", label: "Agency" },
  { id: "healthcare_services", label: "Care" },
  { id: "construction_trades", label: "Trades" },
];

const KERNEL = [
  "What problem are you noticing?",
  "When did it start, or what changed just before?",
  "If you had to name the real cause, what is it?",
  "What is one approach, not a list?",
  "What will you deliberately not do?",
  "What is the first action this week?",
];

const PRESSURE = [
  "What decision are you facing?",
  "What have you already spent on this path?",
  "How sure are you, and why?",
  "What is the strongest reason to stop?",
  "Must this happen now, or does it only feel urgent?",
];

const STARTERS = [
  "Sales are growing, but cash keeps getting tighter.",
  "Should I enter a new country next?",
  "Can I raise prices without damaging profit?",
  "Hire another person, or automate the work?",
];

function holdScroll(update: () => void) {
  const y = window.scrollY;
  update();
  requestAnimationFrame(() => window.scrollTo(0, y));
}

function num(raw: string): SourcedNumber | null {
  if (raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return { value, source: "user" };
}

function run(work: () => string): string {
  try {
    return work();
  } catch (caught) {
    return caught instanceof Error ? caught.message : "That figure cannot be used.";
  }
}

export function Instruments() {
  const [mode, setMode] = useState<Mode>("calculate");
  const [slug, setSlug] = useState<Slug>("buy");

  useEffect(() => {
    const apply = () => {
      if (window.location.hash === "#worth") {
        setMode("calculate");
        setSlug("value");
      }
      if (window.location.hash === "#charge") {
        setMode("calculate");
        setSlug("price");
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  return (
    <section className="ob-instruments" id="worth">
      <p className="ob-kicker">For the owner</p>
      <h2>The questions that keep you up.</h2>
      <div className="ob-modes" role="tablist">
        {(
          [
            ["calculate", "Calculate"],
            ["test", "Test"],
            ["talk", "Talk"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={mode === id ? "is-on" : undefined}
            onClick={() => holdScroll(() => setMode(id))}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "calculate" && (
        <div className="ob-work">
          <div className="ob-picks" role="tablist">
            {QUESTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={slug === item.id ? "is-on has-tip" : "has-tip"}
                data-tip={item.note}
                onClick={() => holdScroll(() => setSlug(item.id))}
              >
                {item.title}
              </button>
            ))}
          </div>
          <div className="ob-glass ob-calc">
            <Calc slug={slug} />
          </div>
        </div>
      )}
      {mode === "test" && <Tests />}
      {mode === "talk" && <Talk />}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
}) {
  return (
    <label className="ob-field">
      <span>{label}</span>
      <span className="ob-control">
        {prefix ? <i>{prefix}</i> : null}
        <input inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} />
      </span>
    </label>
  );
}

function Result({ text }: { text: string }) {
  return text ? <p className="ob-result">{text}</p> : null;
}

function Calc({ slug }: { slug: Slug }) {
  if (slug === "buy") return <Buy />;
  if (slug === "borrow") return <Borrow />;
  if (slug === "take-home") return <TakeHome />;
  if (slug === "price") return <Price />;
  if (slug === "bottleneck") return <Bottleneck />;
  if (slug === "trapped") return <Trapped />;
  if (slug === "keep") return <Keep />;
  if (slug === "growth") return <Growth />;
  if (slug === "who") return <Who />;
  if (slug === "eggs") return <Eggs />;
  if (slug === "lucky") return <Lucky />;
  if (slug === "sell") return <Sell />;
  if (slug === "focus") return <Focus />;
  return <Value />;
}

function Buy() {
  const [cost, setCost] = useState("");
  const [daily, setDaily] = useState("");
  const [days, setDays] = useState("");
  const [risk, setRisk] = useState<AyiRiskLevel>("a-bit-risky");
  const text = run(() => {
    const a = num(cost);
    const b = num(daily);
    const c = num(days);
    if (!a || !b || !c) return "";
    const out = shouldIBuyThis({ cost: a, dailyExtra: b, daysPerWeek: c, riskLevel: risk });
    return `${out.message} In a year of 50 working weeks the extra cash is ${money(out.result.yearlyExtra)}. It needs at least ${money(out.result.minimumNeeded)} before the risk is covered.`;
  });
  return (
    <>
      <h3>Can I afford to expand?</h3>
      <Field label="Cost of the equipment or the extra space" prefix="$" value={cost} onChange={setCost} />
      <Field label="Extra earned on a day you use it" prefix="$" value={daily} onChange={setDaily} />
      <Field label="Days each week" value={days} onChange={setDays} />
      <label className="ob-field">
        <span>How risky is the extra</span>
        <select value={risk} onChange={(event) => setRisk(event.target.value as AyiRiskLevel)}>
          <option value="pretty-safe">Pretty safe</option>
          <option value="a-bit-risky">A bit risky</option>
          <option value="really-risky">Really risky</option>
        </select>
      </label>
      <Result text={text} />
    </>
  );
}

function Borrow() {
  const [income, setIncome] = useState("");
  const [payment, setPayment] = useState("");
  const [life, setLife] = useState("");
  const [years, setYears] = useState("");
  const text = run(() => {
    const a = num(income);
    const b = num(payment);
    const c = num(life);
    const d = num(years);
    if (!a || !b || !c || !d) return "";
    const out = canISafelyBorrow({
      slowWeekIncome: a,
      monthlyPayment: b,
      assetLifeYears: c,
      loanYears: d,
    });
    const fit = out.result.paymentOk
      ? "On a slow week there is room for this payment."
      : "On a slow week this payment takes more than half of what comes in. A lender who looks only at that week would see a tight fit.";
    return `${out.message} ${fit}`;
  });
  return (
    <>
      <h3>Can I safely borrow?</h3>
      <Field label="Income in a slow week" prefix="$" value={income} onChange={setIncome} />
      <Field label="Monthly payment" prefix="$" value={payment} onChange={setPayment} />
      <Field label="Years the thing lasts" value={life} onChange={setLife} />
      <Field label="Years of the loan" value={years} onChange={setYears} />
      <Result text={text} />
    </>
  );
}

function TakeHome() {
  const [cash, setCash] = useState("");
  const [bills, setBills] = useState("");
  const [stock, setStock] = useState("");
  const [loan, setLoan] = useState("");
  const text = run(() => {
    const a = num(cash);
    const b = num(bills);
    const c = num(stock);
    const d = num(loan);
    if (!a || !b || !c || !d) return "";
    return safeTakeHome({ cashOnHand: a, billsOwed: b, nextMonthStock: c, loanPayment: d }).message;
  });
  return (
    <>
      <h3>The true profit audit</h3>
      <Field label="Cash on hand" prefix="$" value={cash} onChange={setCash} />
      <Field label="Bills still owed" prefix="$" value={bills} onChange={setBills} />
      <Field label="Next month's stock" prefix="$" value={stock} onChange={setStock} />
      <Field label="Loan payment due" prefix="$" value={loan} onChange={setLoan} />
      <Result text={text} />
    </>
  );
}

function Who() {
  const [groups, setGroups] = useState(GROUPS);
  const text = run(() => whoElseDoesThisAffect({ groups }).message);
  return (
    <>
      <h3>Who else does this affect?</h3>
      <div className="ob-checks">
        {groups.map((group) => (
          <label key={group.id}>
            <input
              type="checkbox"
              checked={group.checked}
              onChange={() =>
                setGroups((current) =>
                  current.map((item) => (item.id === group.id ? { ...item, checked: !item.checked } : item)),
                )
              }
            />
            {group.label}
          </label>
        ))}
      </div>
      <Result text={text} />
    </>
  );
}

function Eggs() {
  const [rows, setRows] = useState([
    { label: "Shop", days: "" },
    { label: "One buyer", days: "" },
    { label: "Online", days: "" },
  ]);
  const text = run(() => {
    const sources = rows
      .map((row) => ({ label: row.label, days: num(row.days) }))
      .filter((row): row is { label: string; days: SourcedNumber } => row.days !== null);
    if (sources.length === 0) return "";
    const out = eggsInOneBasket({ sources: sources.map((row) => ({ label: row.label, daysPerWeek: row.days })) });
    return `${out.message} Largest share ${Math.round(out.result.largestShare * 100)}%, ${out.result.largestSource}.`;
  });
  return (
    <>
      <h3>Are the eggs in one basket?</h3>
      {rows.map((row, index) => (
        <Field
          key={row.label}
          label={`Days from ${row.label}`}
          value={row.days}
          onChange={(days) => setRows((current) => current.map((item, i) => (i === index ? { ...item, days } : item)))}
        />
      ))}
      <Result text={text} />
    </>
  );
}

function Lucky() {
  const [best, setBest] = useState("");
  const [normal, setNormal] = useState("");
  const text = run(() => {
    const a = num(best);
    const b = num(normal);
    if (!a || !b) return "";
    return luckyDay({ bestDay: a, normalDay: b }).message;
  });
  return (
    <>
      <h3>Revenue stability check</h3>
      <Field label="Best day" prefix="$" value={best} onChange={setBest} />
      <Field label="A normal day" prefix="$" value={normal} onChange={setNormal} />
      <Result text={text} />
    </>
  );
}

function Sell() {
  const [clear, setClear] = useState("");
  const [months, setMonths] = useState("");
  const [offer, setOffer] = useState("");
  const [energy, setEnergy] = useState<EnergyLevel>("managing");
  const text = run(() => {
    const a = num(clear);
    const b = num(months);
    const c = num(offer);
    if (!a || !b || !c) return "";
    return sellOrKeepPushing({
      monthlyClear: a,
      monthsRealistic: b,
      saleOffer: c,
      energyLevel: { value: energy, source: "user" },
    }).message;
  });
  return (
    <>
      <h3>The exit readiness test</h3>
      <Field label="Clear cash each month if you stay" prefix="$" value={clear} onChange={setClear} />
      <Field label="Months you can realistically stay" value={months} onChange={setMonths} />
      <Field label="The offer" prefix="$" value={offer} onChange={setOffer} />
      <label className="ob-field">
        <span>Energy</span>
        <select value={energy} onChange={(event) => setEnergy(event.target.value as EnergyLevel)}>
          <option value="fresh">Fresh</option>
          <option value="managing">Managing</option>
          <option value="running-on-empty">Running on empty</option>
        </select>
      </label>
      <Result text={text} />
    </>
  );
}

function Focus() {
  const [rows, setRows] = useState([
    { name: "Line 1", revenue: "" },
    { name: "Line 2", revenue: "" },
    { name: "Line 3", revenue: "" },
  ]);
  const text = run(() => {
    const lines = rows
      .map((row, index) => ({ id: String(index), name: row.name, revenue: Number(row.revenue) }))
      .filter((row) => Number.isFinite(row.revenue) && row.revenue > 0);
    if (lines.length === 0) return "";
    const out = calculateFocusFinder(lines);
    if (!out) return "";
    const share = Math.round(out.topSliceShare * 100);
    return out.isConcentrated
      ? `${out.topSliceLineLabel} carry ${share}% of the revenue. That is concentrated. An estimate, not a forecast.`
      : `Revenue is spread. The top slice is ${share}%. No single line is the whole business.`;
  });
  return (
    <>
      <h3>Where is the revenue?</h3>
      {rows.map((row, index) => (
        <Field
          key={row.name}
          label={`Revenue for ${row.name}`}
          prefix="$"
          value={row.revenue}
          onChange={(revenue) =>
            setRows((current) => current.map((item, i) => (i === index ? { ...item, revenue } : item)))
          }
        />
      ))}
      <Result text={text} />
    </>
  );
}

function Value() {
  const [sector, setSector] = useState<ValuationSector>("food_beverage");
  const [revenue, setRevenue] = useState("");
  const [ebitda, setEbitda] = useState("");
  const [years, setYears] = useState("");
  const [owner, setOwner] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [legal, setLegal] = useState("");
  const text = run(() => {
    const rev = Number(revenue);
    const earn = Number(ebitda);
    const age = Number(years);
    if (revenue.trim() === "" || ebitda.trim() === "" || years.trim() === "") return "";
    const addBacks = [owner, vehicle, legal].reduce((sum, raw) => sum + (raw.trim() === "" ? 0 : Number(raw) || 0), 0);
    const out = calculateValuation({
      sector,
      annualRevenue: rev,
      annualEbitda: earn + addBacks,
      yearsInOperation: age,
    });
    const band = `${money(out.low)} to ${money(out.high)}`;
    const added =
      addBacks > 0
        ? ` After adding back the ${money(addBacks)} you entered for owner pay, a personal vehicle, or a one-off legal cost,`
        : " On the cash profit you entered, with nothing added back,";
    return `If you sold today, a screening range is ${band}.${added} that is the band to talk about. It is an estimate, not a listing price and not an offer.`;
  });
  return (
    <>
      <h3>What could it list for?</h3>
      <label className="ob-field">
        <span>Kind of work</span>
        <select value={sector} onChange={(event) => setSector(event.target.value as ValuationSector)}>
          {SECTORS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <Field label="Annual revenue" prefix="$" value={revenue} onChange={setRevenue} />
      <Field label="Annual cash profit, as the books show it" prefix="$" value={ebitda} onChange={setEbitda} />
      <Field label="Years operating" value={years} onChange={setYears} />
      <Field label="Owner pay to add back, if it is really profit" prefix="$" value={owner} onChange={setOwner} />
      <Field label="Personal vehicle run through the company" prefix="$" value={vehicle} onChange={setVehicle} />
      <Field label="One-off legal or a cost that will not repeat" prefix="$" value={legal} onChange={setLegal} />
      <Result text={text} />
    </>
  );
}

function Price() {
  const [rival, setRival] = useState("");
  const [extra, setExtra] = useState("");
  const text = run(() => {
    const a = num(rival);
    const b = num(extra);
    if (!a || !b) return "";
    const ask = a.value + b.value * 0.3;
    const ceiling = a.value + b.value;
    return `A rival charges ${money(a.value)}. The extra you create is worth about ${money(b.value)} to the customer. A fair ask on this screen is ${money(ask)}, so most of that extra stays with them. The ceiling is ${money(ceiling)}. This is a screen, not a quote.`;
  });
  return (
    <>
      <h3>What should I charge?</h3>
      <Field label="What a rival charges" prefix="$" value={rival} onChange={setRival} />
      <Field label="Extra money or time you save the customer, in dollars" prefix="$" value={extra} onChange={setExtra} />
      <Result text={text} />
    </>
  );
}

function Bottleneck() {
  const [hours, setHours] = useState("");
  const [growth, setGrowth] = useState("");
  const [pile, setPile] = useState("one person");
  const text = run(() => {
    const a = num(hours);
    const b = num(growth);
    if (!a || !b) return "";
    if (b.value > a.value) return "Hours on growth cannot be more than hours in the week.";
    const share = a.value === 0 ? 0 : b.value / a.value;
    const week =
      share < 1 / 3
        ? "Less than a third of the week is on growth. The week is inside the work."
        : "A third or more of the week is on the business, not only in it.";
    return `${week} The first pile to clear is ${pile}. Everything else waits on that.`;
  });
  return (
    <>
      <h3>Where does the week get stuck?</h3>
      <Field label="Hours you work in a week" value={hours} onChange={setHours} />
      <Field label="Hours of those spent on growth, not the daily pile" value={growth} onChange={setGrowth} />
      <label className="ob-field">
        <span>Where the work piles up</span>
        <select value={pile} onChange={(event) => setPile(event.target.value)}>
          <option>one person</option>
          <option>orders</option>
          <option>customer replies</option>
          <option>stock</option>
        </select>
      </label>
      <Result text={text} />
    </>
  );
}

function Trapped() {
  const [revenue, setRevenue] = useState("");
  const [profit, setProfit] = useState("");
  const [stock, setStock] = useState("");
  const [days, setDays] = useState("");
  const text = run(() => {
    const sales = num(revenue);
    const cash = num(profit);
    const sitting = num(stock);
    const wait = num(days);
    if (!sales || !cash || !sitting || !wait) return "";
    if (sales.value === 0) return "Annual sales need to be more than zero.";
    const unpaid = (sales.value * wait.value) / 365;
    const margin = Math.round((cash.value / sales.value) * 100);
    return `Cash profit is ${margin}% of sales. About ${money(unpaid)} is still unpaid if customers take ${wait.value} days. ${money(sitting.value)} is sitting in stock, not in the bank.`;
  });
  return (
    <>
      <h3>Where is the cash stuck?</h3>
      <Field label="Sales in a year" prefix="$" value={revenue} onChange={setRevenue} />
      <Field label="Cash profit in that year" prefix="$" value={profit} onChange={setProfit} />
      <Field label="Stock sitting unsold" prefix="$" value={stock} onChange={setStock} />
      <Field label="Days customers take to pay" value={days} onChange={setDays} />
      <Result text={text} />
    </>
  );
}

function Keep() {
  const [spend, setSpend] = useState("");
  const [won, setWon] = useState("");
  const [months, setMonths] = useState("");
  const [each, setEach] = useState("");
  const text = run(() => {
    const marketing = num(spend);
    const clients = num(won);
    const stay = num(months);
    const pay = num(each);
    if (!marketing || !clients || !stay || !pay) return "";
    if (clients.value === 0) return "New customers in a month need to be more than zero.";
    const cost = marketing.value / clients.value;
    const worth = pay.value * stay.value;
    const verdict =
      worth < cost
        ? "You pay more to win them than they bring in."
        : worth < cost * 3
          ? "They pay for themselves, with a thin cushion."
          : "They are worth more than they cost to win. Keeping them matters more than buying the next one.";
    return `It costs about ${money(cost)} to win one customer. If they stay ${stay.value} months, they are worth about ${money(worth)}. ${verdict}`;
  });
  return (
    <>
      <h3>Are my customers worth winning?</h3>
      <Field label="Spent to find customers, in a month" prefix="$" value={spend} onChange={setSpend} />
      <Field label="New customers that month" value={won} onChange={setWon} />
      <Field label="Months a typical customer stays" value={months} onChange={setMonths} />
      <Field label="What one customer pays you in a month" prefix="$" value={each} onChange={setEach} />
      <Result text={text} />
    </>
  );
}

function Growth() {
  const [place, setPlace] = useState("room");
  const [months, setMonths] = useState("");
  const cash = num(months);
  const text = !cash
    ? ""
    : place === "room"
      ? "Sell more of what you already sell, to the people who already buy. Loyalty, a clearer offer, a faster reply. This is the move that can miss the least."
      : cash.value < 3
        ? "The cushion is under three months. Do not start a new offer. Sell more of what already pays, and cut what does not."
        : place === "full" && cash.value < 12
          ? "The same offer, somewhere new. Do not invent a second product until the cash can survive a quiet season."
          : place === "full"
            ? "You have room to try a new offer, but start with the people who already know you. A new place and a new offer at once is the move that can miss."
            : cash.value < 6
              ? "The local work is thinning, and the cash cushion is short. Cut what does not pay before you build something new."
              : "A new offer can be the move, because the old place is thinning and the cash can carry a miss. Write the first three steps before you spend.";
  return (
    <>
      <h3>What is the next move?</h3>
      <label className="ob-field">
        <span>The place you sell now</span>
        <select value={place} onChange={(event) => setPlace(event.target.value)}>
          <option value="room">There is still room</option>
          <option value="full">It is full</option>
          <option value="thin">It is thinning</option>
        </select>
      </label>
      <Field label="Months of cash if sales stopped" value={months} onChange={setMonths} />
      <Result text={text} />
    </>
  );
}

function Tests() {
  const [which, setWhich] = useState<"kernel" | "pressure">("kernel");
  return (
    <div className="ob-work">
      <div className="ob-picks">
        <button type="button" className={which === "kernel" ? "is-on" : undefined} onClick={() => holdScroll(() => setWhich("kernel"))}>
          Strategy kernel
        </button>
        <button type="button" className={which === "pressure" ? "is-on" : undefined} onClick={() => holdScroll(() => setWhich("pressure"))}>
          Pressure-test
        </button>
      </div>
      <div className="ob-glass ob-calc">{which === "kernel" ? <Kernel /> : <Pressure />}</div>
    </div>
  );
}

function Kernel() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(KERNEL.length).fill(""));
  const [draft, setDraft] = useState("");
  const done = step >= KERNEL.length;
  return done ? (
    <div>
      <h3>The kernel, in your words.</h3>
      <ul className="ob-lines">
        {KERNEL.map((prompt, index) => (
          <li key={prompt}>
            <span>{prompt}</span>
            {answers[index] || "Left blank."}
          </li>
        ))}
      </ul>
      <p className="ob-note">Nothing here was invented. A blank stays blank.</p>
    </div>
  ) : (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = answers.slice();
        next[step] = draft.trim();
        setAnswers(next);
        setDraft("");
        setStep(step + 1);
      }}
    >
      <h3>{KERNEL[step]}</h3>
      <textarea className="ob-area" value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} />
      <button className="ob-cta" type="submit">
        Next
      </button>
    </form>
  );
}

function Pressure() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(PRESSURE.length).fill(""));
  const [draft, setDraft] = useState("");
  const done = step >= PRESSURE.length;
  return done ? (
    <div>
      <h3>Read it back before you commit.</h3>
      <ul className="ob-lines">
        {PRESSURE.map((prompt, index) => (
          <li key={prompt}>
            <span>{prompt}</span>
            {answers[index] || "Left blank."}
          </li>
        ))}
      </ul>
      <p className="ob-note">
        Money already spent is not a reason to spend more. Feeling urgent is not the same as a deadline. Confidence without a figure stays an assumption.
      </p>
    </div>
  ) : (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = answers.slice();
        next[step] = draft.trim();
        setAnswers(next);
        setDraft("");
        setStep(step + 1);
      }}
    >
      <h3>{PRESSURE[step]}</h3>
      <textarea className="ob-area" value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} />
      <button className="ob-cta" type="submit">
        Next
      </button>
    </form>
  );
}

function Talk() {
  const [text, setText] = useState("");
  return (
    <div className="ob-glass ob-calc">
      <h3>Say it plainly.</h3>
      <p className="ob-note">This page will not invent a reading. Write the decision, and it goes to the desk.</p>
      <div className="ob-starters">
        {STARTERS.map((line) => (
          <button key={line} type="button" onClick={() => setText(line)}>
            {line}
          </button>
        ))}
      </div>
      <textarea className="ob-area" rows={5} value={text} onChange={(event) => setText(event.target.value)} placeholder="The decision, the numbers you know, and what is still unknown." />
      <a
        className="ob-cta"
        href={`mailto:axtsam30@gmail.com?subject=${encodeURIComponent("A question for the desk")}&body=${encodeURIComponent(text)}`}
      >
        Send to the desk
      </a>
    </div>
  );
}
