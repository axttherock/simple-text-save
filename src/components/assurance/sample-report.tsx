import { offerActive } from "@/lib/offer";

const OPTIONS: [string, string][] = [
  ["A. Hire a full-time senior bookkeeper now", "Frees about two owner days a week, but adds a fixed salary before the new client work is signed."],
  ["B. Hire part-time for 6 months, then decide", "Lower fixed cost and an easy exit; slower to take work off the owner."],
  ["C. Do not hire; raise prices and drop the smallest clients", "No new payroll; risks losing clients the firm wants to keep."],
];
const RISKS: [string, string, "Verified" | "Estimate" | "Unknown"][] = [
  ["Current monthly owner hours on client work", "Taken from the owner's own timesheets", "Verified"],
  ["Hours a new hire saves after 3 months of training", "Based on the role description and typical ramp-up", "Estimate"],
  ["Whether two new prospects sign in Q1", "Not known until they decide", "Unknown"],
];
const TAG = { Verified: "t-v", Estimate: "t-e", Unknown: "t-u" } as const;

export function SampleReport() {
  return (
    <section className="a-sec" id="sample-report" aria-labelledby="sample-h">
      <div className="a-wrap">
        <p className="a-eyebrow">Sample report, illustrative</p>
        <h2 id="sample-h">What a Decision Report looks like.</h2>
        <p className="a-body">
          A shortened example for a fictional firm. The business, names and numbers are invented to show the structure.
          It is not a past client and makes no claim about results. A real report uses your own figures.
        </p>
        <article className="a-report">
          <header className="a-report-h">
            <span>Decision Report · Illustrative sample</span>
            <span>Fictional business: a 6-person bookkeeping firm</span>
          </header>
          <div className="a-report-row">
            <h3><span className="a-num">01</span> The question</h3>
            <p>Should we hire a second senior bookkeeper before January, or wait?</p>
          </div>
          <div className="a-report-row">
            <h3><span className="a-num">02</span> The options</h3>
            <ul className="a-report-list">
              {OPTIONS.map(([o, d]) => (<li key={o}><b>{o}</b><span>{d}</span></li>))}
            </ul>
          </div>
          <div className="a-report-row">
            <h3><span className="a-num">03</span> What the answer depends on</h3>
            <ul className="a-tags">
              {RISKS.map(([n, why, t]) => (<li key={n}><span>{n}<small className="a-small" style={{ display: "block", margin: 0 }}>{why}</small></span><em className={TAG[t]}>{t}</em></li>))}
            </ul>
          </div>
          <div className="a-report-row">
            <h3><span className="a-num">04</span> The main risks</h3>
            <p>Hiring full-time before new work is signed puts a fixed cost on uncertain revenue. Not hiring keeps the owner as the bottleneck through the busiest months.</p>
          </div>
          <div className="a-report-row a-report-call">
            <h3><span className="a-num">05</span> Recommendation</h3>
            <div><p><b>Wait, with a test.</b> Take option B. Move to a full-time hire only if the conditions below are met.</p>
            <p className="a-small">What would prove this wrong: both prospects sign before December 15, or owner hours stay above 50 a week after the part-time hire starts.</p></div>
          </div>
          <div className="a-report-row">
            <h3><span className="a-num">06</span> Test plan</h3>
            <ol className="a-report-list">
              <li><b>Weeks 1–2</b><span>Post a part-time role and set a firm start date.</span></li>
              <li><b>Weeks 3–8</b><span>Track owner hours weekly against the current baseline.</span></li>
              <li><b>Week 8</b><span>Review: hire full-time, keep part-time, or stop.</span></li>
            </ol>
          </div>
        </article>
        {offerActive() && (
          <p className="a-small">Through Dec 31: list up to three decisions and I answer one, complimentary, in a report like this.</p>
        )}
      </div>
    </section>
  );
}
