import type { Metadata } from "next";
import Link from "next/link";

import DecisionPressureTest from "@/components/ayo/DecisionPressureTest";
import Disclaimer from "@/components/Disclaimer";

export const metadata: Metadata = {
  title: "Decision Pressure-Test | Ayo by AYAM",
  description: "Use Ayo to pressure-test the reasoning behind an important business decision.",
};

export default function DecisionPressureTestPage() {
  return (
    <main className="shell ayo-guided-shell">
      <nav className="ayo-nav">
        <Link href="/meet-ayo">← Back to Meet Ayo</Link>
        <span className="mono-fine">AI-assisted · Private session</span>
      </nav>
      <div className="note note-sage ayo-guided-privacy">
        Your answers are sent to Ayo&apos;s configured AI provider for this analysis. AYAM does not
        save this guided session to its own database. See the Privacy page for provider handling.
      </div>
      <DecisionPressureTest />
      <Disclaimer />
    </main>
  );
}
