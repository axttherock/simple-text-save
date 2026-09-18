// ============================================================
// AYAM — Disclaimer Footer (spec §48 rule 5)
// Mandatory, persistent UI element.
// ============================================================

import Link from "next/link";

export default function Disclaimer() {
  return (
    <footer
      style={{
        marginTop: "2.5rem",
        paddingTop: "1.25rem",
        borderTop: "1px solid var(--line)",
        textAlign: "center",
      }}
      className="stack-xs"
    >
      <p className="fine">
        <strong>Disclaimer:</strong> Ayam aggregates public data to support your judgement. It does
        not give formal legal, financial, or accounting advice — talk to a qualified professional
        before any major decision.
      </p>
      <p className="fine">
        <Link href="/privacy">Privacy</Link>
        <span style={{ color: "var(--line-strong)" }}> · </span>
        <Link href="/terms">Terms</Link>
      </p>
    </footer>
  );
}
