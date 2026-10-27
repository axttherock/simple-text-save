import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18nStart, useLang } from "@/lib/i18n/use";
import { t } from "@/lib/i18n/runtime";
import { OFFER_END, offerActive } from "@/lib/offer";
import { SubpageNav } from "@/components/subpage-nav";

const MAIL = "axtsam30@gmail.com";
const SITE = "https://ayam-strategies.vercel.app";

export const Route = createFileRoute("/for-accountants")({
  component: AccountantsPage,
  head: () => ({
    meta: [
      { title: "For accountants and bookkeepers · AYAM Strategies" },
      {
        name: "description",
        content:
          "A second opinion on your clients' big decisions. You keep the tax and the books; I check the decision itself and give a written go, wait, or stop.",
      },
    ],
  }),
});

function clientNote() {
  const offer = offerActive() ? " " + t("Your first Decision Report is complimentary until {date}.", { date: t(OFFER_END) }) : "";
  return (
    t(
      "Hi [name], before you sign [the lease / the loan / the new hire], it may be worth a second opinion on the decision itself. AYAM Strategies gives owners a short written go, wait, or stop, with every number labelled and a small test before the big spend. Fixed fee, agreed up front.",
    ) + `${offer} ${SITE}`
  );
}

function AccountantsPage() {
  useI18nStart();
  useLang(); // re-render the note in the visitor's language
  const [status, setStatus] = useState<"" | "copied" | "manual">("");
  const noteRef = useRef<HTMLParagraphElement>(null);
  const note = clientNote();

  // Clipboard API first, then the older execCommand copy; if both are blocked, select the text for a manual copy.
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(note);
      ok = true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = note;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
    }
    if (ok) {
      setStatus("copied");
      setTimeout(() => setStatus(""), 2500);
      return;
    }
    const range = document.createRange();
    if (noteRef.current) range.selectNodeContents(noteRef.current);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    setStatus("manual");
  };

  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main">
        <p className="ob-kicker">For accountants and bookkeepers</p>
        <h1 className="sp-h1">A second opinion on your clients&apos; big decisions.</h1>
        <p className="ob-lead sp-lead">
          Your clients ask whether they can afford a lease, a hire or a loan. You know their books. I check the decision
          itself and write down a go, wait, or stop, so the question does not land on you alone.
        </p>

        <section className="sp-section">
          <h2>Who checks what</h2>
          <div className="sp-pair">
            <div className="ob-glass sp-box">
              <h3>You</h3>
              <p>Tax, the books, and how the deal is recorded.</p>
            </div>
            <div className="ob-glass sp-box">
              <h3>AYAM</h3>
              <p>Whether the decision itself makes sense: the numbers, the risks, a small test, and a written stop rule.</p>
            </div>
          </div>
        </section>

        <section className="sp-section">
          <h2>How an introduction works</h2>
          <ol className="sp-list sp-num">
            <li>You notice a client weighing a big commitment.</li>
            <li>Send them the note below, or copy me into an email.</li>
            <li>I reply within one working day and agree a fixed fee and delivery date with them, in writing.</li>
            <li>With your client&apos;s permission, you get a copy of the report, so the numbers line up with your books.</li>
          </ol>
        </section>

        <section className="sp-section">
          <h2>What I will not do</h2>
          <ul className="sp-list">
            <li>Give tax, legal or accounting advice. That stays with you.</li>
            <li>Change how anything is recorded, or take over the books.</li>
            <li>Take commissions or referral fees from lenders, landlords or vendors.</li>
          </ul>
        </section>

        <section className="sp-section">
          <h2>A note you can send a client</h2>
          <div className="ob-glass sp-note">
            <p ref={noteRef} data-no-i18n>{note}</p>
            <button type="button" className="ob-cta" onClick={copy}>
              {status === "copied" ? "Copied" : "Copy the note"}
            </button>
            <span className="sp-small" role="status" aria-live="polite">
              {status === "copied" ? "Paste it into your email or message." : status === "manual" ? "The note is selected. Press Ctrl+C, or Cmd+C on a Mac, to copy it." : ""}
            </span>
          </div>
        </section>

        <aside className="sp-cta">
          <p className="sp-cta-h">Introduce a client, or just say hello.</p>
          <p>
            <span>Email me at</span> <a data-no-i18n href={`mailto:${MAIL}?subject=${encodeURIComponent("Accountant introduction")}`}>{MAIL}</a>
          </p>
          <p>You can also point clients to the free break-even calculator or the decision guides first.</p>
          <div className="sp-cta-row">
            <a className="ob-cta" href={`mailto:${MAIL}?subject=${encodeURIComponent("Accountant introduction")}`}>Email me</a>
            <Link className="ob-cta-ghost" to="/break-even">Free break-even calculator</Link>
            <Link className="ob-cta-ghost" to="/decisions">Decision guides</Link>
          </div>
        </aside>
      </main>
    </div>
  );
}
