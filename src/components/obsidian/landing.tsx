import { useEffect, useRef, useState, type FormEvent } from "react";
import { Instruments } from "@/components/obsidian/instruments";
import { RISK_BUFFERS, type AyiRiskLevel } from "@/lib/ayi/defaults";
import { shouldIBuyThis } from "@/lib/ayi/shouldIBuyThis";
import { money } from "@/lib/ayi/validation";

const MAIL = "axtsam30@gmail.com";
const MAIL_ALT = "akshatsinghchauhan38@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";
const SOURCES = ["Tape", "Filings", "Credit", "Rates", "Ledger"];

const MESSY = [
  "rev_q,,,, 4.2e6 ??",
  "debt  NULL   11800000",
  "ebitda   —    see tab 3",
  "cash  220k or 2.2m",
  "note: ask finance",
];

export function ObsidianPage() {
  const [armed, setArmed] = useState(false);
  const audio = useDeskAudio();

  function openWorth() {
    history.replaceState(null, "", "#worth");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    document.getElementById("worth")?.scrollIntoView({ behavior: "smooth" });
  }

  function openAccess() {
    setArmed(true);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="ob-root">
      <header className="ob-nav">
        <a className="ob-mark" href="#top">
          AYAM
        </a>
        <nav className="ob-nav-links">
          <a href="#start">Start</a>
          <a href="#desk">Questions</a>
          <a href="#sample">Sample</a>
          <a href="#book">Book</a>
        </nav>
      </header>

      <main id="top">
        <Hero onEstimate={openWorth} onGoal={openAccess} />
        <Start onQuestions={() => document.getElementById("desk")?.scrollIntoView({ behavior: "smooth" })} />
        <Sample />
        <Desk audio={audio} />
        <Why />
        <Lexicon />
        <Method />
        <AddBacks />
        <Stats />
        <Close armed={armed} onReady={audio.chime} />
      </main>
    </div>
  );
}

function Hero({ onEstimate, onGoal }: { onEstimate: () => void; onGoal: () => void }) {
  return (
    <section className="ob-hero">
      <p className="ob-kicker">AYAM Strategies</p>
      <h1>Know exactly what your business is worth — and how to make it worth more.</h1>
      <p className="ob-lead">
        Corporate-level modeling, scaled for an owner. The price, the week, the cash that is stuck, and a sale you can explain.
      </p>
      <button className="ob-cta" type="button" onClick={onEstimate}>
        Get your free valuation estimate
      </button>
      <button className="ob-textlink" type="button" onClick={onGoal}>
        Or book a 20-minute window
      </button>
      <div className="ob-owls">
        <figure>
          <img src="/owl-ayi.jpg" alt="" width={160} height={160} />
          <figcaption>Ayi · the number</figcaption>
        </figure>
        <figure>
          <img src="/owl-ayo.jpg" alt="" width={160} height={160} />
          <figcaption>Ayo · the question</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Dashboard() {
  return (
    <div className="ob-stage" aria-hidden="true">
      <div className="ob-slab">
        <div className="ob-slab-bar">
          <span>Valuation framework</span>
          <span className="ob-live">Live</span>
        </div>
        <div className="ob-slab-grid">
          <div className="ob-pane">
            <p>Enterprise value</p>
            <strong>48.6</strong>
            <Spark />
          </div>
          <div className="ob-pane">
            <p>Debt coverage</p>
            <Ring value="1.84×" />
          </div>
          <div className="ob-pane ob-pane-wide">
            <p>Cut</p>
            <ul>
              <li>
                <span>Revenue</span>
                <em>Verified</em>
              </li>
              <li>
                <span>Net debt</span>
                <em>Estimate</em>
              </li>
              <li>
                <span>One-off legal</span>
                <em>Unknown</em>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Spark() {
  return (
    <svg className="ob-spark" viewBox="0 0 240 72" fill="none">
      <path
        d="M0 54 C 24 50, 36 58, 52 44 S 88 18, 110 28 150 12, 176 22 220 8, 240 16"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function Ring({ value, amount = 72 }: { value: string; amount?: number }) {
  const dash = Math.max(12, Math.min(168, (amount / 100) * 188));
  return (
    <div className="ob-ring">
      <svg viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30" />
        <circle cx="40" cy="40" r="30" className="ob-ring-arc" style={{ strokeDasharray: `${dash} 188` }} />
      </svg>
      <b>{value}</b>
    </div>
  );
}

function Authority() {
  return (
    <section className="ob-authority" aria-label="Sources the desk reads">
      <p>Reads the record. Does not borrow a name.</p>
      <ul>
        {SOURCES.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}

function Mechanism() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const total = node.offsetHeight - window.innerHeight;
        const seen = Math.min(Math.max(-rect.top, 0), total);
        setProgress(total > 0 ? seen / total : 1);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const stage = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;

  return (
    <section className="ob-mechanism" ref={ref} id="method">
      <div className="ob-mechanism-sticky">
        <div>
          <p className="ob-kicker">The cut</p>
          <h2>A file arrives messy. It leaves labeled.</h2>
          <ol>
            <li className={stage === 0 ? "is-on" : undefined}>Raw columns. Holes. Two stories in one sheet.</li>
            <li className={stage === 1 ? "is-on" : undefined}>The model drafts the reading in seconds. The cut does not change.</li>
            <li className={stage === 2 ? "is-on" : undefined}>A person signs what may move money. Unknown stays blank.</li>
          </ol>
        </div>
        <div className="ob-glass ob-transform" data-stage={stage}>
          {stage === 0 && (
            <pre>
              {MESSY.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </pre>
          )}
          {stage === 1 && (
            <div className="ob-draft">
              <span />
              <span />
              <span />
              <p>Drafting the reading</p>
            </div>
          )}
          {stage === 2 && (
            <div className="ob-clean">
              <p>Signed reading</p>
              <strong>Scale. Do not add a second system.</strong>
              <ul>
                <li>
                  <span>Coverage</span>
                  <b>1.84×</b>
                  <em>Verified</em>
                </li>
                <li>
                  <span>Value</span>
                  <b>48.6</b>
                  <em>Estimate</em>
                </li>
                <li>
                  <span>Legal reserve</span>
                  <b>—</b>
                  <em>Unknown</em>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Start({ onQuestions }: { onQuestions: () => void }) {
  const steps = [
    ["01", "Pick one question", "Not the whole page. One worry is enough."],
    ["02", "Type numbers you already know", "No file. No spreadsheet. Leave a blank if you do not have it."],
    ["03", "Read one sentence", "That sentence is the answer. Book a window only if you want a person on it."],
  ];
  return (
    <section className="ob-method" id="start">
      <p className="ob-kicker">Start here</p>
      <h2>Three steps. Then you are in it.</h2>
      <div className="ob-steps">
        {steps.map(([n, title, body]) => (
          <article key={n} className="ob-glass">
            <p className="ob-kicker">{n}</p>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <button className="ob-cta" type="button" onClick={onQuestions}>
        Open the questions
      </button>
    </section>
  );
}

function Sample() {
  function openSample() {
    history.replaceState(null, "", "#charge");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    document.getElementById("desk")?.scrollIntoView({ behavior: "smooth" });
  }
  return (
    <section className="ob-method" id="sample">
      <p className="ob-kicker">A sample, already filled</p>
      <h2>This is what an answer looks like.</h2>
      <article className="ob-glass ob-sample">
        <p className="ob-kicker">What should I charge?</p>
        <p>
          A rival charges $120. The extra you create is worth about $50 to the customer. A fair ask on this screen is $135, so most of that extra stays with them. The ceiling is $170. This is a screen, not a quote.
        </p>
        <p className="ob-note">These numbers are an example. Yours replace them.</p>
        <button className="ob-textlink" type="button" onClick={openSample}>
          Try it with your numbers
        </button>
      </article>
    </section>
  );
}

function Why() {
  return (
    <section className="ob-method" id="why">
      <h2>Why we use corporate finance for small businesses.</h2>
      <p className="ob-lead">
        Accountants tell you what you did. We tell you what you are worth. Most small businesses only look at their numbers at tax time, to see what they owe. Corporate finance is different. It is the math used by large companies and investors to look at future cash, to see what a loan can carry, and to raise the price a buyer might pay. We took those same tools and made them plain enough for an owner who wants to grow, protect, and one day sell. The screens also cover the price, where the week goes, cash that is sitting still, and whether a customer is worth winning again.
      </p>
    </section>
  );
}

const LEXICON = [
  {
    term: "Discounted cash flow and terminal value",
    name: "The future wealth predictor",
    body: "How much cash the business can generate over the next five years, and what a buyer might pay for that cash today.",
  },
  {
    term: "EBITDA normalization and add-backs",
    name: "Finding your hidden profit",
    body: "A car, health cover, or owner pay run through the company lowers the tax number. Enter those costs and the model adds them back, so a buyer sees the cash the business actually makes. The range can rise. It is an estimate, not a new price.",
  },
  {
    term: "Debt service coverage ratio",
    name: "The safe borrowing limit",
    body: "Before a loan for equipment or more space, the screen tests a slow week. It shows how much the payment can be before it squeezes the cash you keep.",
  },
  {
    term: "Revenue concentration risk",
    name: "The too-many-eggs test",
    body: "If the biggest customer leaves, does the business still stand? The screen shows where the money comes from, before a buyer or a lender has to point at it.",
  },
  {
    term: "Value to the customer",
    name: "What you should charge",
    body: "Start from what a rival charges. Add only a share of the extra time or money you save the customer. Most of that extra stays with them. The rest is a fair ask, not a quote.",
  },
  {
    term: "The one constraint",
    name: "Where the week gets stuck",
    body: "A business is usually held by one pile: one person, the orders, the replies, or the stock. Clear that first. The rest of the week waits on it.",
  },
  {
    term: "Cash tied up in the work",
    name: "Where the cash is stuck",
    body: "Profit on paper is not cash in the bank. Unpaid bills and stock on a shelf are the two places it hides.",
  },
  {
    term: "Cost to win, value if they stay",
    name: "Are customers worth winning?",
    body: "What you spend to find one customer, set against what they pay if they stay. If the first number is larger, more ads will not fix it.",
  },
];

function Lexicon() {
  return (
    <section className="ob-method" id="lexicon">
      <p className="ob-kicker">The same math, in plain words</p>
      <h2>What it is. What it means for you.</h2>
      <div className="ob-lex">
        {LEXICON.map((item) => (
          <article key={item.name} className="ob-glass">
            <p className="ob-kicker">{item.term}</p>
            <h3>{item.name}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Desk({ audio }: { audio: DeskAudio }) {
  return (
    <section className="ob-bento-wrap" id="desk">
      <p className="ob-kicker">The desk</p>
      <h2>One question at a time.</h2>
      <div className="ob-bento">
        <Purchase audio={audio} />
        <article className="ob-glass ob-card-risk" onMouseEnter={audio.hum}>
          <p className="ob-kicker">Ayo</p>
          <img className="ob-owl-sm" src="/owl-ayo.jpg" alt="" width={72} height={72} />
          <h3>A plain question, when a number is not enough.</h3>
          <p className="ob-note">Say what changed. The draft will not invent a figure you did not give. A person signs what may move money.</p>
        </article>
        <article className="ob-glass">
          <p className="ob-kicker">Coverage</p>
          <Ring value="1.84×" />
          <p className="ob-note">Debt service against cash the business keeps. A figure, not a mood.</p>
        </article>
        <article className="ob-glass">
          <p className="ob-kicker">Gate</p>
          <h3>One signature</h3>
          <p className="ob-note">Unknown stays blank. Fluency is not a source.</p>
        </article>
      </div>
      <Instruments />
    </section>
  );
}

function Purchase({ audio }: { audio: DeskAudio }) {
  const [cost, setCost] = useState("");
  const [daily, setDaily] = useState("");
  const [days, setDays] = useState("");
  const [risk, setRisk] = useState<AyiRiskLevel>("a-bit-risky");
  const costN = Number(cost);
  const dailyN = Number(daily);
  const daysN = Number(days);
  const ready = cost.trim() !== "" && daily.trim() !== "" && days.trim() !== "";
  const rate = 0.035 + RISK_BUFFERS[risk];
  const yearly = ready ? dailyN * daysN * 50 : null;
  const bar = ready ? costN * rate : null;
  let reading = "";
  if (ready) {
    try {
      const out = shouldIBuyThis({
        cost: { value: costN, source: "user" },
        dailyExtra: { value: dailyN, source: "user" },
        daysPerWeek: { value: daysN, source: "user" },
        riskLevel: risk,
      });
      reading = out.message;
    } catch (caught) {
      reading = caught instanceof Error ? caught.message : "That figure cannot be used.";
    }
  }

  const chime = useRef(audio.chime);
  chime.current = audio.chime;
  const verdict = !reading ? "" : reading.startsWith("Nice") ? "yes" : reading.startsWith("This is a close") ? "close" : "no";
  useEffect(() => {
    if (verdict) chime.current();
  }, [verdict]);

  return (
    <article className="ob-glass ob-card-chat" onMouseEnter={audio.hum}>
      <header className="ob-desk-head">
        <img className="ob-owl-sm" src="/owl-ayi.jpg" alt="" width={72} height={72} />
        <div>
          <p className="ob-kicker">Ayi</p>
          <h3>Can I afford to expand?</h3>
        </div>
      </header>
      <div className="ob-split">
        <div>
          <label className="ob-field">
            <span>Cost of the equipment or the extra space</span>
            <span className="ob-control">
              <i>$</i>
              <input inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>Extra earned on a day you use it</span>
            <span className="ob-control">
              <i>$</i>
              <input inputMode="decimal" value={daily} onChange={(event) => setDaily(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>Days each week</span>
            <span className="ob-control">
              <input inputMode="decimal" value={days} onChange={(event) => setDays(event.target.value)} />
            </span>
          </label>
          <label className="ob-field">
            <span>How risky is the extra</span>
            <select value={risk} onChange={(event) => setRisk(event.target.value as AyiRiskLevel)}>
              <option value="pretty-safe">Pretty safe</option>
              <option value="a-bit-risky">A bit risky</option>
              <option value="really-risky">Really risky</option>
            </select>
          </label>
        </div>
        <div className="ob-tree" aria-label="Drafted reading">
          <p>Drafted reading</p>
          <ol>
            <li>
              <span>Yearly extra, 50 working weeks</span>
              <b>{yearly === null ? "—" : money(yearly)}</b>
              <em>{yearly === null ? "Unknown" : "Estimate"}</em>
            </li>
            <li>
              <span>Required return</span>
              <b>{Math.round(rate * 1000) / 10}%</b>
              <em>Estimate</em>
            </li>
            <li>
              <span>Bar after the haircut</span>
              <b>{bar === null ? "—" : money(bar)}</b>
              <em>{bar === null ? "Unknown" : "Estimate"}</em>
            </li>
            <li>
              <span>Surplus against that bar</span>
              <b>{yearly === null || bar === null ? "—" : money(yearly - bar)}</b>
              <em>{yearly === null || bar === null ? "Unknown" : "Estimate"}</em>
            </li>
          </ol>
          <p className="ob-result">
            {reading || "Enter the three figures. You will see, in plain words, whether the expansion clears the screen. A blank stays blank."}
          </p>
          <p className="ob-note">A screening cut: cash, a required return, then a haircut. Not an appraisal, and not a signed value.</p>
        </div>
      </div>
    </article>
  );
}

function Method() {
  const steps = [
    ["01", "Frame the decision", "Name the money question. Buy, borrow, value, or coverage."],
    ["02", "Cut the data and label it", "Each figure is verified, an estimate, or unknown."],
    ["03", "Let AI draft", "Seconds. The draft is not the signature."],
    ["04", "One gate, then a call", "A person signs what may move money."],
  ];
  return (
    <section className="ob-method">
      <h2>One cut. Then a signature.</h2>
      <div>
        {steps.map(([index, label, body]) => (
          <article key={index}>
            <span>{index}</span>
            <h3>{label}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AddBacks() {
  const [email, setEmail] = useState("");
  const [opened, setOpened] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    window.open("/checklist", "_blank", "noopener");
    const note = document.createElement("a");
    note.href = `mailto:${MAIL}?subject=${encodeURIComponent("Exit checklist")}&body=${encodeURIComponent(`Email: ${address}\nAsked for the 10 things to fix before a sale.`)}`;
    note.click();
    setOpened(true);
  }

  return (
    <section className="ob-method" id="add-backs">
      <p className="ob-kicker">Before a sale</p>
      <h2>The books often hide what the business is worth.</h2>
      <p className="ob-lead">
        Many owners price the company off the tax return. Owner pay, a personal vehicle, and a one-off legal bill were taken out to lower tax. Add those back, when they are truly not a cost of running the business, and the market value is often higher. This page does not guess them. You enter them on the worth screen, and the range moves.
      </p>
      <form className="ob-magnet" onSubmit={onSubmit}>
        <p>10 things to fix before you sell. The list opens as soon as you leave an email.</p>
        <label>
          Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
        </label>
        <button className="ob-cta" type="submit">
          Open the checklist
        </button>
      </form>
      {opened && <p className="ob-note">The checklist should be open in a new tab. Your mail app has the note to the desk.</p>}
    </section>
  );
}
  function Stats() {
  const rows = [
    ["12.2%", 12.2, "More of the work finished", "On tasks a model can actually do, people using it finished 12.2% more. A field study. Not this desk’s client book."],
    ["25.1%", 25.1, "Less time on the same work", "The same study. The draft was faster. The signature was not."],
    ["40%+", 40, "Higher scored quality", "On those inside-reach tasks only. A better draft is not a promise about your file."],
  ] as const;
  return (
    <section className="ob-stats">
      <h2>The cost of a first reading is collapsing. Judgment is not.</h2>
      <p className="ob-lead">A field study of work a model can do. Read the figure. Do not treat it as a forecast for your file.</p>
      <div>
        {rows.map(([figure, amount, title, body]) => (
          <article key={figure}>
            <Ring value={figure} amount={amount} />
            <Spark />
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const GOALS = ["Sell my business", "Buy a competitor", "Fix cash flow", "Secure a business loan"] as const;

const WINDOWS = ["This week, morning", "This week, afternoon", "Next week, morning", "Next week, afternoon"] as const;

function Close({ armed, onReady }: { armed: boolean; onReady: () => void }) {
  const [sent, setSent] = useState(false);
  const [goals, setGoals] = useState<string[]>([]);
  const [windowChoice, setWindowChoice] = useState("");

  function toggle(goal: string) {
    setGoals((current) => (current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (goals.length === 0 || !windowChoice) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Goal: ${goals.join("; ")}`,
      `Window: ${windowChoice}`,
      "Length: 20 minutes",
      "Nothing is held until Axt confirms.",
    ].join("\n");
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent("A 20-minute window")}&body=${encodeURIComponent(body)}`;
    setSent(true);
    onReady();
  }

  return (
    <footer className="ob-close" id="book">
      <p className="ob-quiet">A named person. A written result. A direct line.</p>
      <div className={`ob-glass ob-brief ${armed ? "is-building" : ""}`}>
        <p className="ob-kicker">Book a window</p>
        <Scramble text="Twenty minutes. You pick the window." play={armed} />
        <p className="ob-lead">
          Nothing is held until Axt replies. This opens your mail with the window you picked. The desk does not close for a holiday.
        </p>
        <form onSubmit={onSubmit}>
          <fieldset className="ob-aims">
            <legend>What is your primary goal?</legend>
            {GOALS.map((item) => (
              <button
                key={item}
                type="button"
                className={goals.includes(item) ? "is-on" : undefined}
                aria-pressed={goals.includes(item)}
                onClick={() => toggle(item)}
              >
                {item}
              </button>
            ))}
          </fieldset>
          <fieldset className="ob-aims">
            <legend>When should the call be?</legend>
            {WINDOWS.map((item) => (
              <button
                key={item}
                type="button"
                className={windowChoice === item ? "is-on" : undefined}
                aria-pressed={windowChoice === item}
                onClick={() => setWindowChoice(item)}
              >
                {item}
              </button>
            ))}
          </fieldset>
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <button type="submit" disabled={goals.length === 0 || !windowChoice}>
            Request this window
          </button>
        </form>
        {sent && <p className="ob-note">Your mail app should open with the window. It is not booked until Axt writes back.</p>}
      </div>
      <div className="ob-foot">
        <span>AYAM Strategies</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
          <a href={`mailto:${MAIL}`}>{MAIL}</a>
          <a href={`mailto:${MAIL_ALT}`}>{MAIL_ALT}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </span>
      </div>
    </footer>
  );
}

function Scramble({ text, play }: { text: string; play: boolean }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!play) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(text);
      return;
    }
    const glyphs = "01AXY7";
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      setShown(
        text
          .split("")
          .map((character, index) => {
            if (character === " ") return " ";
            return frame > index + 6 ? character : glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join(""),
      );
      if (frame > text.length + 10) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [play, text]);
  return <h2>{shown}</h2>;
}

type DeskAudio = ReturnType<typeof useDeskAudio>;

function useDeskAudio() {
  const ctx = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const last = useRef(0);
  onRef.current = on;

  function context() {
    if (!onRef.current) return null;
    if (!ctx.current) ctx.current = new AudioContext();
    if (ctx.current.state === "suspended") void ctx.current.resume();
    return ctx.current;
  }

  function tone(frequency: number, duration: number, gainValue: number) {
    const audio = context();
    if (!audio) return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  return {
    on,
    toggle: () => {
      setOn((value) => !value);
    },
    hum: () => {
      const now = performance.now();
      if (now - last.current < 700) return;
      last.current = now;
      tone(92, 0.28, 0.015);
    },
    chime: () => {
      tone(523, 0.18, 0.02);
      window.setTimeout(() => tone(784, 0.22, 0.016), 90);
    },
  };
}
