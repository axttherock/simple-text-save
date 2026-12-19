import { useI18nStart } from "@/lib/i18n/use";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { markLeadSuccess } from "@/lib/analytics";
import { pageHead } from "@/lib/site";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";
import { Select } from "@/components/select";
import {
  CATEGORY, COUNTRIES, DESC_MAX, DESC_MIN, REVENUE, TIMELINE,
  isFreeMail, validate, type FieldErrors, type FirstLookInput,
} from "@/lib/first-look";

export const Route = createFileRoute("/first-look")({
  component: FirstLookPage,
  head: () =>
    pageHead({
      title: "First Look · AYAM Strategies",
      description:
        "A First Look for founders and owners facing an expensive or hard-to-reverse decision. A short, independent view with clear assumptions and a point to change course.",
      path: "/first-look",
    }),
});

const PROBLEMS = [
  {
    q: "A second location looks ready. Is it?",
    lines: [
      "Check first: is the first site full at peak times every week, or only on some days?",
      "What decides it: how many customers would really travel to the new site, and what it costs to staff.",
      "Likely risk: the new site pulls customers from the old one instead of adding new ones.",
      "Small test first: a pop-up, extended hours, or a shared space before signing a long lease.",
    ],
    change: "Change course if the test does not bring in customers who are new to you.",
  },
  {
    q: "Prices have to go up. By how much, and for whom?",
    lines: [
      "Check first: which products or customers carry most of the margin today.",
      "What decides it: how many customers stay after a rise, by group, not on average.",
      "Likely risk: the best customers leave quietly while the busiest ones stay.",
      "Small test first: raise prices for new customers or one product line before everyone.",
    ],
    change: "Change course if the customers you most want to keep start to leave.",
  },
  {
    q: "A senior hire that costs a lot and takes months to pay back.",
    lines: [
      "Check first: what work is waiting today, and who is doing it now.",
      "What decides it: how soon the hire frees up the owner or brings in work that pays for the role.",
      "Likely risk: the role is hard to fill, and the gap lasts longer than planned.",
      "Small test first: a part-time or project-based arrangement for a set period.",
    ],
    change: "Change course if the freed-up time is not turning into paid work.",
  },
];

const STEPS = [
  ["Share the decision", "Use the form below. A few minutes. No documents needed yet."],
  ["I review it", "I read what you sent and the public evidence. I reply within one working day to say whether a First Look fits."],
  ["Your First Look", "A short written view: the question, what decides it, assumptions labeled Verified, Estimate or Unknown, a small test, and a point to change course."],
  ["Decide the next step", "Reply in writing with any questions. If a Diagnostic or Review would help, you get the terms in writing. If the answer is to wait or stop, I say so."],
];

const EMPTY: FirstLookInput = { name: "", email: "", company: "", website: "", country: "", revenue: "", category: "", timeline: "", challenge: "" };
const LABEL: Record<string, string> = {
  name: "Name", email: "Business email", company: "Company", website: "Website", country: "Country",
  revenue: "Annual revenue", category: "Decision category", timeline: "Decision timeline", challenge: "Your decision",
};

function FirstLookPage() {
  useI18nStart();
  const navigate = useNavigate();
  const [data, setData] = useState<FirstLookInput>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef<number>(0);
  const hp = useRef<HTMLInputElement>(null);
  useEffect(() => { started.current = Date.now(); }, []);

  const set = (k: keyof FirstLookInput) => (e: { target: { value: string } }) => {
    const v = e.target.value;
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const freeMail = data.email.includes("@") && isFreeMail(data.email);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(data);
    setErrors(errs);
    const keys = Object.keys(errs);
    if (keys.length) {
      setStatus(`Please fix ${keys.length === 1 ? "1 field" : `${keys.length} fields`}: ${keys.map((k) => LABEL[k]).join(", ")}.`);
      document.getElementById(`fl-${keys[0]}`)?.focus();
      return;
    }
    setBusy(true);
    setStatus("Sending…");
    try {
      const r = await fetch("/api/first-look", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, hp: hp.current?.value || "", startedAt: started.current }),
      });
      const p = (await r.json().catch(() => null)) as
        | { ok?: boolean; errors?: FieldErrors; message?: string; relay?: { endpoint: string; payload: Record<string, string> } }
        | null;
      if (r.ok && p?.ok && !p.relay) {
        // honeypot path: pretend success, no conversion
        setStatus("Thank you.");
        return;
      }
      if (r.ok && p?.ok && p.relay) {
        const fs = await fetch(p.relay.endpoint, {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify(p.relay.payload),
        });
        const fp = (await fs.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
        if (fs.ok && (fp?.success === true || fp?.success === "true")) {
          markLeadSuccess();
          navigate({ to: "/thank-you" });
          return;
        }
        setStatus(
          /activat/i.test(fp?.message ?? "")
            ? "The enquiry inbox is still being set up. Please email ayam.analytics@gmail.com directly for now."
            : "Your enquiry did not send. Please try again, or email ayam.analytics@gmail.com directly.",
        );
        return;
      }
      if (p?.errors) setErrors(p.errors);
      setStatus(p?.message || "Something went wrong. Please try again.");
    } catch {
      setStatus("Network problem. Please try again, or email ayam.analytics@gmail.com.");
    } finally {
      setBusy(false);
    }
  }

  const err = (k: keyof FirstLookInput) =>
    errors[k] ? <span className="fl-err" id={`fl-${k}-err`}>{errors[k]}</span> : null;
  const aria = (k: keyof FirstLookInput, extra?: string) => ({
    id: `fl-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? `fl-${k}-err` : "", extra || ""].filter(Boolean).join(" ") || undefined,
  });

  return (
    <div className="ob-root fl-root">
      <SubpageNav ctaHref="#enquire" />

      <main>
        <section className="ob-hero fl-hero">
          <p className="ob-kicker">First Look · AYAM Strategies</p>
          <h1>A big decision deserves a clear first look before you commit.</h1>
          <p className="ob-lead ob-measure">
            For founders and owners weighing an expensive or hard-to-reverse move: a new location, a price change, a key
            hire, a new channel. You get a short, independent view of what decides it, with clear assumptions and a point
            to change course.
          </p>
          <div className="ob-hero-actions">
            <a className="ob-cta" href="#enquire">Request a private consultation</a>
            <a className="ob-cta-ghost" href="#sample">See a sample report</a>
          </div>
        </section>

        <section className="ob-method fl-section" aria-labelledby="fl-problems">
          <p className="ob-kicker">Decisions I look at</p>
          <h2 id="fl-problems">How I approach it</h2>
          <div className="fl-cards">
            {PROBLEMS.map((p) => (
              <article className="ob-glass fl-card" key={p.q}>
                <h3>{p.q}</h3>
                <ul>{p.lines.map((l) => <li key={l}>{l}</li>)}</ul>
                <p className="fl-change">{p.change}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ob-method fl-section" aria-labelledby="fl-process">
          <p className="ob-kicker">The process</p>
          <h2 id="fl-process">How a First Look works</h2>
          <ol className="fl-steps">
            {STEPS.map(([t, d], i) => (
              <li key={t}><b aria-hidden="true">{i + 1}</b><div><h3>{t}</h3><p>{d}</p></div></li>
            ))}
          </ol>
        </section>

        <section className="ob-method fl-section" id="sample" aria-labelledby="fl-sample">
          <p className="ob-kicker">Sample deliverable</p>
          <h2 id="fl-sample">What the written view looks like</h2>
          <div className="ob-glass fl-sample">
            <a href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener" className="fl-sample-img">
              <img src="/first-look/sample-report-page1.jpg" width={280} height={396} loading="lazy"
                alt="First page of the sample Decision Report" />
            </a>
            <div>
              <p>A sample report shows the format: the question in one line, the numbers that decide it, each assumption labeled Verified, Estimate or Unknown, a small test, and the point at which to change course.</p>
              <p>It is a sample of the format, not a real client&apos;s work.</p>
              <p><a className="ob-cta-ghost fl-inline-btn" href="/AYAM-Sample-Decision-Report.pdf" target="_blank" rel="noopener">Open the sample report (PDF)</a></p>
            </div>
          </div>
        </section>

        <section className="ob-close fl-section" id="enquire" aria-labelledby="fl-form-title">
          <div className="ob-glass ob-brief fl-form">
            <p className="ob-kicker">Request a private consultation</p>
            <h2 id="fl-form-title">Tell me about the decision.</h2>
            <p className="ob-lead">I reply within one working day. Fields marked * are required.</p>
            <form onSubmit={onSubmit} noValidate aria-describedby="fl-privacy">
              <div className="ob-hp" aria-hidden="true">
                <label>Leave this empty<input ref={hp} name="company_url" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <div className="ob-form-row">
                <label htmlFor="fl-name">Name *
                  <input {...aria("name")} required autoComplete="name" maxLength={120} value={data.name} onChange={set("name")} />
                  {err("name")}
                </label>
                <label htmlFor="fl-email">Business email *
                  <input {...aria("email", freeMail ? "fl-email-hint" : "")} type="email" required autoComplete="email" maxLength={160} value={data.email} onChange={set("email")} />
                  {freeMail && !errors.email ? <span className="fl-hint" id="fl-email-hint">A company email helps me check fit faster, but this is fine.</span> : null}
                  {err("email")}
                </label>
              </div>
              <div className="ob-form-row">
                <label htmlFor="fl-company">Company *
                  <input {...aria("company")} required autoComplete="organization" maxLength={160} value={data.company} onChange={set("company")} />
                  {err("company")}
                </label>
                <label htmlFor="fl-website">Website
                  <input {...aria("website")} type="url" inputMode="url" autoComplete="url" placeholder="example.com" maxLength={200} value={data.website} onChange={set("website")} />
                  {err("website")}
                </label>
              </div>
              <div className="ob-form-row">
                <div className="ui-field">
                  <label htmlFor="fl-country" id="fl-country-label">Country *</label>
                  <Select id="fl-country" labelId="fl-country-label" name="country" required value={data.country} onChange={(v) => set("country")({ target: { value: v } })}
                    options={COUNTRIES} invalid={!!errors.country} describedBy={aria("country")["aria-describedby"]} />
                  {err("country")}
                </div>
                <div className="ui-field">
                  <label htmlFor="fl-revenue" id="fl-revenue-label">Annual revenue (your currency) *</label>
                  <Select id="fl-revenue" labelId="fl-revenue-label" name="revenue" required value={data.revenue} onChange={(v) => set("revenue")({ target: { value: v } })}
                    options={REVENUE} invalid={!!errors.revenue} describedBy={aria("revenue")["aria-describedby"]} />
                  {err("revenue")}
                </div>
              </div>
              <div className="ob-form-row">
                <div className="ui-field">
                  <label htmlFor="fl-category" id="fl-category-label">Decision category *</label>
                  <Select id="fl-category" labelId="fl-category-label" name="category" required value={data.category} onChange={(v) => set("category")({ target: { value: v } })}
                    options={CATEGORY} invalid={!!errors.category} describedBy={aria("category")["aria-describedby"]} />
                  {err("category")}
                </div>
                <div className="ui-field">
                  <label htmlFor="fl-timeline" id="fl-timeline-label">Decision timeline *</label>
                  <Select id="fl-timeline" labelId="fl-timeline-label" name="timeline" required value={data.timeline} onChange={(v) => set("timeline")({ target: { value: v } })}
                    options={TIMELINE} invalid={!!errors.timeline} describedBy={aria("timeline")["aria-describedby"]} />
                  {err("timeline")}
                </div>
              </div>
              <label htmlFor="fl-challenge">The decision you are weighing *
                <textarea {...aria("challenge", "fl-count")} required rows={6} minLength={DESC_MIN} maxLength={DESC_MAX}
                  placeholder="e.g. We are deciding whether to open a second location next year or extend hours at the first one."
                  value={data.challenge} onChange={set("challenge")} />
                <span className="fl-hint" id="fl-count">{data.challenge.trim().length} / {DESC_MAX} characters (at least {DESC_MIN})</span>
                {err("challenge")}
              </label>
              <p className="fl-privacy" id="fl-privacy">
                I use these details only to reply to you about this decision.
                Read the <Link to="/privacy">Privacy notice</Link>.
              </p>
              <button type="submit" disabled={busy}>{busy ? "Sending…" : "Request a private consultation"}</button>
              <p className="fl-status" role="status" aria-live="polite">{status}</p>
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
