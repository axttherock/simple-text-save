import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { KINDS } from "@/lib/brief";

const NAV = [
  { href: "#instruments", label: "Instruments" },
  { href: "#method", label: "Method" },
  { href: "#compare", label: "Compare" },
  { href: "#offers", label: "Work" },
  { href: "#shift", label: "Shift" },
];

const LABELS = [
  { name: "Verified", detail: "We can point to the row, the source, or the file. If we cannot, it is not verified." },
  { name: "Estimate", detail: "A reasoned number from the data we have. Useful for a screen. Not a fact." },
  { name: "Assumption", detail: "A belief the model or the brief is carrying. We try to break it before anyone spends." },
  { name: "Unknown", detail: "Left blank on purpose. An AI that fills this in is how a serious firm gets embarrassed." },
];

const STEPS = [
  { n: "01", title: "Frame the decision", body: "One sentence. The choice the data has to inform, not a tour of the tools." },
  { n: "02", title: "Cut the data and label it", body: "Every claim is verified, an estimate, an assumption, or unknown. The model does not get to blur them." },
  { n: "03", title: "AI-crafted. A person signs.", body: "Interpretation by hand is slow and easy to misread. AI-crafted with a person's artistic approach, the reading comes together in seconds. A person still signs what you see." },
  { n: "04", title: "One gate, then a call", body: "Scale, change, or stop. No second system until the first one has earned it." },
];

const TRUST = [
  { title: "The work is visible", body: "Sources, labels, and the number we refused to invent. That is the deliverable." },
  { title: "Your numbers stay yours", body: "Margins, lists, and files are not training fodder and not a case study unless you say so." },
  { title: "The model does not ship alone", body: "AI intelligence drafts in seconds. If it cannot show its work, it does not leave the desk." },
];

const TRACE = [
  {
    source: "Source file",
    state: "Read",
    note: "Only a file you can point to. If it is not in the cut, it is not evidence.",
  },
  {
    source: "Outliers",
    state: "Held",
    note: "Extreme rows stay out of the average until a person decides they belong.",
  },
  {
    source: "Estimate",
    state: "Labeled",
    note: "A reasoned number from the data on hand. Useful for a screen. Not a fact.",
  },
  {
    source: "Unknown",
    state: "Left open",
    note: "Left blank on purpose. An invented figure here is how a decision gets hurt.",
  },
  {
    source: "Draft",
    state: "Awaiting a person",
    note: "The model may write the draft. It does not leave until someone signs it.",
  },
];

const EMPTY_MAIL = "mailto:axtsam30@gmail.com";

function Opening() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % TRACE.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, [held]);

  function choose(index: number) {
    setHeld(true);
    setActive(index);
  }

  const row = TRACE[active];

  return (
    <section id="top" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-7">
          <p className="text-xs tracking-widest text-accent uppercase">AI intelligence and data analysis</p>
          <h1 className="mt-5 max-w-xl font-display text-5xl leading-[0.96] font-medium tracking-tight md:text-6xl">
            The analysis is done before the money moves.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Data interpretation is hard. Done by hand, it is slow and easy to misread. AI intelligence drafts that
            reading in seconds. A person signs what you see.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href={EMPTY_MAIL} className="press hover-fill group inline-flex min-h-12 items-center justify-center gap-2 bg-ink px-5 text-paper">
              Commission a brief
              <ArrowRight className="nudge size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a href="#method" className="press hover-line inline-flex min-h-12 items-center justify-center px-4 text-ink">
              Read the method
            </a>
          </div>
        </div>
        <div className="border border-line bg-surface md:col-span-5">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="text-xs tracking-widest text-muted uppercase">Live cut</p>
              <p className="text-xs text-muted">{held ? "Your selection" : "Choose a row"}</p>
            </div>
            <div role="listbox" aria-label="Steps in a cut" aria-activedescendant={`cut-${active}`}>
              {TRACE.map((item, index) => {
                const on = index === active;
                return (
                  <button
                    key={item.source}
                    id={`cut-${index}`}
                    type="button"
                    role="option"
                    aria-selected={on}
                    className={
                      on
                        ? "press flex min-h-12 w-full items-center justify-between gap-4 border-b border-line bg-paper px-5 text-left text-sm"
                        : "press flex min-h-12 w-full items-center justify-between gap-4 border-b border-line px-5 text-left text-sm transition-colors duration-150 hover:bg-paper"
                    }
                    onClick={() => choose(index)}
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-6 tabular-nums text-muted">0{index + 1}</span>
                      <span className={on ? "text-ink" : "text-muted"}>{item.source}</span>
                    </span>
                    <span className={on ? "text-accent" : "text-muted"}>{item.state}</span>
                  </button>
                );
              })}
            </div>
            <p className="min-h-16 px-5 py-4 text-sm text-ink" aria-live="polite">
              {row?.note}
            </p>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState(0);
  const [labelOn, setLabelOn] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !document.documentElement.classList.contains("motion")) {
      nodes.forEach((node) => node.classList.add("show"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(1, window.scrollY / height) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function pickLabel(index: number) {
    if (index === label) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setLabel(index);
      return;
    }
    setLabelOn(false);
    window.setTimeout(() => {
      setLabel(index);
      setLabelOn(true);
    }, 180);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 text-ink backdrop-blur-sm">
        <div className="h-0.5 bg-line" aria-hidden="true">
          <div className="h-full bg-accent" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#top" className="flex items-baseline gap-2">
            <span className="font-display text-xl font-medium tracking-tight">AYAM</span>
            <span className="text-xs tracking-widest text-muted uppercase">Strategies</span>
          </a>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="link-rule inline-flex min-h-11 items-center text-sm tracking-wide text-muted hover:text-ink">
                {item.label}
              </a>
            ))}
            <a href={EMPTY_MAIL} className="press hover-fill inline-flex min-h-11 items-center bg-ink px-4 text-sm text-paper">
              Commission a brief
            </a>
          </nav>
          <button
            type="button"
            className="press inline-flex size-11 items-center justify-center md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
        <div
          className={
            open
              ? "grid grid-rows-[1fr] transition-[grid-template-rows] duration-200 ease-out md:hidden"
              : "grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out md:hidden"
          }
        >
          <nav id="mobile-nav" className="overflow-hidden" aria-label="Mobile" inert={open ? undefined : true}>
            <div className="border-t border-line px-5 py-3">
              {NAV.map((item) => (
                <a key={item.href} href={item.href} className="flex min-h-11 items-center text-base" onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main id="main">
        <Opening />

        <section id="instruments" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
            <div data-reveal className="reveal max-w-3xl">
              <p className="text-xs tracking-widest text-muted uppercase">One house</p>
              <h2 className="mt-3 font-display text-4xl leading-none font-medium tracking-tight md:text-5xl">
                The instruments open the question. The desk signs the answer.
              </h2>
              <p className="mt-5 text-lg text-muted">
                The public site you already know was a calm second opinion: Ayi for a number, Ayo for a messier
                question. That part stays. It now sits inside AYAM Strategies. The tools help you stop guessing. The
                firm is what stands behind the reading when money is about to move.
              </p>
            </div>
            <div className="mt-14 grid border-t border-ink md:grid-cols-2">
              <article data-reveal className="reveal border-b border-line py-8 md:border-r md:border-b-0 md:pr-10">
                <p className="text-xs tracking-widest text-muted uppercase">Ayi · a number</p>
                <h3 className="mt-4 font-display text-3xl leading-none">Instant calculation</h3>
                <p className="mt-4 text-muted">
                  A figure, not a judgment. The math is instant and it shows the working. No model is invited to
                  decorate it. Use Ayi when the question is a number you can point at.
                </p>
              </article>
              <article data-reveal className="reveal py-8 md:pl-10" style={{ animationDelay: "90ms" }}>
                <p className="text-xs tracking-widest text-accent uppercase">Ayo · a messier question</p>
                <h3 className="mt-4 font-display text-3xl leading-none">A guided conversation</h3>
                <p className="mt-4 text-muted">
                  The decision is not one sum. Ayo walks it with you, from research you can check, and it says when it
                  does not know. Use Ayo before you spend. It does not sign for you.
                </p>
              </article>
            </div>
            <p data-reveal className="reveal mt-10 max-w-2xl text-muted">
              Ayi and Ayo are not a second company, and they are not a subscription with a new name. They are how you
              enter. When the reading has to move money, it leaves this desk with a person on it. That person is Axt.
              The desk does not close for Christmas.
            </p>
            <a href={EMPTY_MAIL} className="press hover-line mt-8 inline-flex min-h-12 items-center text-ink">
              Bring the question to the desk
            </a>
          </div>
        </section>

        <section id="reach" className="border-t border-line">
          <dl className="mx-auto grid max-w-6xl md:grid-cols-3">
            {[
              ["01", "Remote", "No city is the headquarters of the method."],
              ["02", "Any region", "São Paulo, Delhi, Athens, or a place not yet named. Same standard."],
              ["03", "Discretion", "One engagement does not become the firm’s advertisement."],
            ].map(([index, title, body]) => (
              <div
                key={index}
                data-reveal
                className="reveal group border-t border-line px-5 py-8 md:border-t-0 md:border-l md:first:border-l-0"
                style={{ animationDelay: `${index === "01" ? 0 : index === "02" ? 90 : 180}ms` }}
              >
                <dt className="text-xs tracking-widest text-muted uppercase">
                  <span className="ink-shift mr-3 tabular-nums group-hover:text-accent">{index}</span>
                  {title}
                </dt>
                <dd className="mt-3 max-w-xs text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="method" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-12 md:py-24">
            <div data-reveal className="reveal md:col-span-4">
              <p className="text-xs tracking-widest text-muted uppercase">Method</p>
              <h2 className="mt-3 font-display text-4xl leading-none font-medium tracking-tight">
                Data first. AI second. A person last.
              </h2>
            </div>
            <ol className="md:col-span-8">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  data-reveal
                  className="reveal group grid grid-cols-12 gap-4 border-t border-line py-6"
                  style={{ animationDelay: `${Number(step.n) * 70}ms` }}
                >
                  <span className="ink-shift col-span-2 font-display text-lg text-accent group-hover:text-ink md:col-span-1">{step.n}</span>
                  <div className="col-span-10 md:col-span-11">
                    <h3 className="font-medium">{step.title}</h3>
                    <p className="mt-1 text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div data-reveal className="reveal border-t border-line bg-surface">
            <div className="mx-auto max-w-6xl px-5 py-10">
              <p className="text-xs tracking-widest text-muted uppercase">How a number is allowed to appear</p>
              <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Evidence labels">
                {LABELS.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    role="tab"
                    aria-selected={label === index}
                    className={
                      label === index
                        ? "press min-h-11 border-b border-ink px-1 text-sm"
                        : "press min-h-11 border-b border-transparent px-1 text-sm text-muted"
                    }
                    onClick={() => pickLabel(index)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <p
                className="mt-5 min-h-24 max-w-2xl text-lg transition-opacity duration-200 ease-out"
                style={{ opacity: labelOn ? 1 : 0 }}
                role="tabpanel"
              >
                {LABELS[label]?.detail}
              </p>
            </div>
          </div>
        </section>

        <section id="compare" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
            <div data-reveal className="reveal">
              <p className="text-xs tracking-widest text-muted uppercase">Human, then AI</p>
              <h2 className="mt-3 max-w-3xl font-display text-4xl leading-[1.02] font-medium tracking-tight md:text-5xl">
                The cost of a first reading is collapsing. Judgment is not.
              </h2>
              <p className="mt-5 max-w-2xl text-lg text-muted">
                This is the change in the era. Intelligence used to be scarce, slow, and locked inside a few people.
                A small operator can now hold a first reading that once took a department. The person does not
                disappear. The person is the one who can be asked why.
              </p>
            </div>
            <div className="mt-14 grid border-t border-ink md:grid-cols-2">
              <article data-reveal className="reveal border-b border-line py-8 md:border-r md:border-b-0 md:pr-10">
                <p className="text-xs tracking-widest text-muted uppercase">Before · a person alone</p>
                <h3 className="mt-4 font-display text-3xl leading-none">Hours, and two stories</h3>
                <ul className="mt-6 space-y-3 text-muted">
                  <li>The slow part is hunting columns and rewriting the same comparison.</li>
                  <li>Two careful people can read one file and return two businesses.</li>
                  <li>A tired reader fills a hole with a fluent sentence. Nothing is labeled.</li>
                  <li>The check happens late, or the memo ships because the week ran out.</li>
                </ul>
              </article>
              <article data-reveal className="reveal py-8 md:pl-10" style={{ animationDelay: "90ms" }}>
                <p className="text-xs tracking-widest text-accent uppercase">After · AI intelligence, then a person</p>
                <h3 className="mt-4 font-display text-3xl leading-none">Seconds, then a signature</h3>
                <ul className="mt-6 space-y-3 text-muted">
                  <li>The model drafts the reading in seconds. The cut is the same every time.</li>
                  <li>Each line is verified, an estimate, an assumption, or unknown.</li>
                  <li>A missing column stays blank. Fluency is not allowed to cover it.</li>
                  <li>The person spends the hour on the cash drawer, and signs what may move money.</li>
                </ul>
              </article>
            </div>
            <div data-reveal className="reveal mt-16">
              <p className="text-xs tracking-widest text-muted uppercase">What a study measured · not a promise</p>
              <p className="mt-3 max-w-2xl text-muted">
                In 2023, a field experiment with 758 consultants at Boston Consulting Group gave some of them GPT-4 and
                some of them nothing. On tasks inside what the model could actually do, the group with AI finished
                more, finished faster, and scored higher. On a task outside that edge, AI made them worse.
              </p>
            </div>
            <dl className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["12.2%", "More tasks finished", "Inside the model’s reach, versus consultants with no AI."],
                ["25.1%", "Faster", "Same experiment. Speed of the work, not speed of a signed decision."],
                ["40%+", "Higher quality", "Scored quality on those inside-reach tasks. A study result, not your file."],
                ["−19 pt", "Worse, off the edge", "On one harder judgment task, AI users were 19 points less likely to be right."],
              ].map(([figure, title, body]) => (
                <div key={title} data-reveal className="reveal border-b border-line py-8 md:px-6">
                  <dt>
                    <span className="font-display text-4xl leading-none">{figure}</span>
                    <span className="mt-3 block font-medium">{title}</span>
                  </dt>
                  <dd className="mt-2 text-sm text-muted">{body}</dd>
                </div>
              ))}
            </dl>
            <p data-reveal className="reveal mt-10 max-w-2xl">
              That is why this is more trusted, not less. A truth-seeking draft you can audit beats a late memo no one
              can check. The benefit is a reading cheap enough to run before the money moves. The trust is the label,
              the blank, and the person who signs. Use the machine where it is strong. Do not ask it to pretend at the
              edge. If the draft and the cash drawer disagree, the cash drawer is right.
            </p>
            <div data-reveal className="reveal mt-16 border-t border-ink pt-10">
              <p className="text-xs tracking-widest text-muted uppercase">Why not only a subscription</p>
              <h3 className="mt-3 max-w-2xl font-display text-3xl leading-none font-medium tracking-tight md:text-4xl">
                Everyone can buy the same intelligence. That is why it is not the advantage.
              </h3>
              <ul className="mt-8 border-t border-line">
                {[
                  [
                    "The plug is not the work",
                    "A subscription is the new electricity. It is cheap, and it is on for anyone who pays. A firm that only resells the plug has nothing to sell.",
                  ],
                  [
                    "You are not beaten by the model",
                    "You are beaten by the operator who aims it at the real constraint and refuses the fluent wrong answer. Access is no longer rare. Aim is.",
                  ],
                  [
                    "The engine is not the orbit",
                    "Buying the model does not put a decision in motion. The product is the system around it: the cut, the blank, the test, and a person who can be asked why.",
                  ],
                  [
                    "No stake, no signature",
                    "The subscription will answer. It has no stake in your cash drawer, and it cannot stand behind the sentence. The dangerous future is a confident system with no one accountable when it is wrong.",
                  ],
                ].map(([title, body]) => (
                  <li key={title} className="grid gap-2 border-b border-line py-6 md:grid-cols-12">
                    <h4 className="font-medium md:col-span-4">{title}</h4>
                    <p className="text-muted md:col-span-8">{body}</p>
                  </li>
                ))}
              </ul>
              <h3 className="mt-14 max-w-2xl font-display text-3xl leading-none font-medium tracking-tight md:text-4xl">
                What only this desk will do.
              </h3>
              <ul className="mt-8 border-t border-line">
                {[
                  [
                    "Sign your file",
                    "A subscription can draft any file. It cannot put a name on yours and stand behind it. Axt signs what a client is allowed to see.",
                  ],
                  [
                    "Leave the hole empty",
                    "The model will fill a gap to sound finished. This desk will not. An unknown stays unknown. That refusal is the work a license does not do.",
                  ],
                  [
                    "Aim at your constraint",
                    "The same model is sold to everyone. Only a reading pointed at your cash, your cost, and your customer changes the move. The aim is not in the subscription.",
                  ],
                  [
                    "Stay when others close",
                    "Other desks take Christmas and go dark. This one does not. The work runs for you 24 hours a day, 7 days a week, because a decision does not wait for a holiday.",
                  ],
                ].map(([title, body]) => (
                  <li key={title} className="grid gap-2 border-b border-line py-6 md:grid-cols-12">
                    <h4 className="font-medium md:col-span-4">{title}</h4>
                    <p className="text-muted md:col-span-8">{body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="offers" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
            <div data-reveal className="reveal">
              <p className="text-xs tracking-widest text-muted uppercase">The work</p>
              <h2 className="mt-3 max-w-xl font-display text-4xl leading-none font-medium tracking-tight">
                Three engagements. No tool menu.
              </h2>
            </div>
            <ul className="mt-14 border-t border-ink">
              {KINDS.map((offer, index) => (
                <li key={offer.id} data-reveal className="reveal border-b border-line" style={{ animationDelay: `${index * 90}ms` }}>
                  <button
                    type="button"
                    className="press row-hover group grid w-full gap-3 py-8 text-left md:grid-cols-12 md:items-baseline md:gap-6"
                    onClick={() => {
                      window.location.href = EMPTY_MAIL;
                    }}
                  >
                    <span className="ink-shift font-display text-sm text-muted tabular-nums group-hover:text-accent md:col-span-1">
                      0{index + 1}
                    </span>
                    <span className="font-display text-3xl leading-none font-medium md:col-span-4">{offer.label}</span>
                    <span className="text-muted md:col-span-5">{offer.line}</span>
                    <span className="inline-flex items-center gap-2 text-sm md:col-span-2 md:justify-end">
                      Commission
                      <ArrowRight className="nudge size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="trust" className="border-t border-line bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
            <div data-reveal className="reveal">
              <p className="text-xs tracking-widest text-on-accent uppercase">Why the work holds</p>
              <h2 className="mt-4 max-w-3xl font-display text-4xl leading-[1.05] font-medium tracking-tight md:text-5xl">
                Serious analysis does not perform confidence.
              </h2>
            </div>
            <ul className="mt-16 border-t border-paper/20">
              {TRUST.map((item, index) => (
                <li
                  key={item.title}
                  data-reveal
                  className="reveal grid gap-3 border-b border-paper/20 py-8 md:grid-cols-12 md:items-baseline"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <span className="text-xs tracking-widest text-paper/60 tabular-nums md:col-span-1">0{index + 1}</span>
                  <h3 className="font-display text-2xl font-medium md:col-span-4">{item.title}</h3>
                  <p className="text-paper/75 md:col-span-7">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="practice" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-12 md:py-24">
            <div data-reveal className="reveal md:col-span-4">
              <p className="text-xs tracking-widest text-muted uppercase">The practice</p>
              <h2 className="mt-3 font-display text-4xl leading-none font-medium tracking-tight">
                A named person. A written result. A direct line.
              </h2>
            </div>
            <dl className="md:col-span-8">
              {[
                ["Who it is for", "An operator with one decision and some data. Not a company shopping for a platform."],
                ["What you leave with", "A labeled cut of the data, the unknowns written down, and one gate: scale, change, or stop."],
                ["Who signs", "Axt. One person approves what a client sees."],
                ["When the desk is open", "24 hours a day, 7 days a week. Including Christmas. The work does not close when other firms do."],
                ["Write directly", "axtsam30@gmail.com"],
              ].map(([title, body]) => (
                <div key={title} data-reveal className="reveal grid gap-2 border-t border-line py-6 md:grid-cols-12">
                  <dt className="font-medium md:col-span-4">{title}</dt>
                  <dd className="text-muted md:col-span-8">
                    {title === "Write directly" ? (
                      <a className="link-rule text-ink" href="mailto:axtsam30@gmail.com">
                        {body}
                      </a>
                    ) : (
                      body
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="shift" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
            <div data-reveal className="reveal">
              <p className="text-xs tracking-widest text-muted uppercase">The constraint</p>
              <h2 className="mt-3 max-w-3xl font-display text-4xl leading-none font-medium tracking-tight">
                The rate of closing barely moved. The tools did.
              </h2>
              <p className="mt-5 max-w-2xl text-muted">
                Two counts. Do not mix them. The small-firm figures are the US Small Business Administration, Office of
                Advocacy, July 2024. The survival figures are every private employer establishment, not only small
                ones. US Bureau of Labor Statistics, Table 7.
              </p>
            </div>
            <dl className="mt-12 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["34.8 million", "Small businesses in the US", "99.9% of businesses. SBA Advocacy, July 2024."],
                ["45.9%", "Of US workers", "About 59 million people. Same source. Not a survival rate."],
                ["43.5%", "Of GDP", "Small businesses’ share of US GDP. Same source."],
                ["77.9%", "Still open after one year", "Opened in the year ended March 2024. 988,310 opened. 769,449 remained by March 2025. BLS."],
                ["50.2%", "Still open after five years, then", "Opened in the year ended March 2015. Observed March 2020. BLS."],
                ["51.4%", "Still open after five years, now", "Opened in the year ended March 2020. 767,573 opened. 394,689 remained in March 2025. BLS."],
                ["34.7%", "Still open after ten years", "The March 2015 cohort, observed March 2025. 677,876 opened. 235,071 remained. BLS."],
                ["1.4 million", "New establishments, 2022", "Opened for the first time. 1.2 million closed for good that year. SBA Advocacy. Establishments, not only small firms."],
                ["65% vs 34%", "Reported a revenue effect", "2024 S&P Global study for AWS. What data-driven smaller firms said. Not who stayed open."],
              ].map(([figure, title, body]) => (
                <div key={title} data-reveal className="reveal border-b border-line py-8 md:px-6">
                  <dt>
                    <span className="font-display text-4xl leading-none">{figure}</span>
                    <span className="mt-3 block font-medium">{title}</span>
                  </dt>
                  <dd className="mt-2 text-sm text-muted">{body}</dd>
                </div>
              ))}
            </dl>
            <p data-reveal className="reveal mt-10 max-w-2xl text-muted">
              The five-year rate moved about one point. The table does not say why they closed. Reading that table by hand is
              the slow part, and it is easy to mix a survival rate with a small-firm count. AI intelligence drafts the
              reading in seconds. A person still throws out anything that does not change the cash, the cost, or the
              customer. If the draft and the cash drawer disagree, the cash drawer is right.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-12 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-2xl">AYAM Strategies</p>
          <p className="text-sm text-muted">AI intelligence and data analysis. Remote. One standard, any region.</p>
          <p className="text-sm text-muted">
            <a className="link-rule text-ink" href="mailto:axtsam30@gmail.com">
              axtsam30@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
