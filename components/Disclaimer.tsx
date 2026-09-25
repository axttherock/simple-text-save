// ============================================================
// AYAM — Disclaimer Footer (spec §48 rule 5)
// Mandatory, persistent UI element.
// ============================================================

import Link from "next/link";

interface DisclaimerProps {
  variant?: "ayam" | "ayi";
}

const DISCLAIMER_COPY = {
  ayam: (
    <>
      Ayam aggregates public data to support your judgement. It does not give formal legal,
      financial, or accounting advice — talk to a qualified professional before any major decision.
    </>
  ),
  ayi: (
    <>
      Ayi does simple, honest math — not guesses, not AI chat. Every answer shows exactly how it was
      worked out, in plain words. Ayi supports your judgment; she does not replace legal, tax,
      accounting, or regulated financial advice.
    </>
  ),
};

export default function Disclaimer({ variant = "ayam" }: DisclaimerProps) {
  return (
    <footer
      style={{
        marginTop: "2.5rem",
        paddingTop: "1.25rem",
        borderTop: "1px solid var(--line)",
        textAlign: "center",
      }}
      className={`stack-xs ${variant === "ayi" ? "ayi-disclaimer" : ""}`}
    >
      <p className="fine">
        <strong>Disclaimer:</strong> {DISCLAIMER_COPY[variant]}
      </p>
      <p className="fine">
        <Link href="/about">About &amp; Methodology</Link>
        <span style={{ color: "var(--line-strong)" }}> · </span>
        <Link href="/privacy">Privacy</Link>
        <span style={{ color: "var(--line-strong)" }}> · </span>
        <Link href="/terms">Terms</Link>
        <span style={{ color: "var(--line-strong)" }}> · </span>
        <a href="mailto:hello@ayamstrategies.com">Contact</a>
      </p>
    </footer>
  );
}
