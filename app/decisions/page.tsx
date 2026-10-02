import type { Metadata } from "next";
import Link from "next/link";

import DecisionTimeline from "@/components/decisions/DecisionTimeline";
import Disclaimer from "@/components/Disclaimer";

export const metadata: Metadata = {
  title: "Your Decisions | AYAM",
  description: "A private, browser-local timeline and calibration view for your AYAM decisions.",
};

export default function DecisionsPage() {
  return (
    <main className="shell ayo-guided-shell">
      <nav className="ayo-nav">
        <Link href="/meet-ayo">← Back to Meet Ayo</Link>
        <Link href="/ayo/decision-contracts">Decision Contracts</Link>
      </nav>
      <header className="decision-contract-page-header">
        <p className="label">Decision calibration</p>
        <h1>Your decisions, in one local timeline</h1>
        <p>
          See what needs attention and what past outcomes are teaching you. AYAM derives this view
          from records in this browser; it does not upload the timeline or calibration data.
        </p>
      </header>
      <DecisionTimeline />
      <Disclaimer />
    </main>
  );
}
