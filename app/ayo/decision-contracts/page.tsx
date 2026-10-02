import type { Metadata } from "next";
import Link from "next/link";

import DecisionContractLibrary from "@/components/ayo/DecisionContractLibrary";
import Disclaimer from "@/components/Disclaimer";

export const metadata: Metadata = {
  title: "Decision Contracts | Ayo by AYAM",
  description: "Review locally saved AYAM Decision Contracts, compare expected and actual outcomes, and capture lessons.",
};

export default function DecisionContractsPage() {
  return (
    <main className="shell ayo-guided-shell">
      <nav className="ayo-nav decision-library-nav">
        <Link href="/meet-ayo">← Back to Meet Ayo</Link>
        <div className="row">
          <Link href="/decisions">Your decision timeline</Link>
          <span className="mono-fine">Stored only in this browser</span>
        </div>
      </nav>
      <header className="decision-contract-page-header">
        <p className="label">Decision assurance</p>
        <h1>Saved Decision Contracts</h1>
        <p>
          Revisit what you decided, what would change your mind, and whether the expected outcome
          actually happened. Capture what changed and what you will remember next time. AYAM does
          not upload these saved records.
        </p>
      </header>
      <DecisionContractLibrary />
      <Disclaimer />
    </main>
  );
}
