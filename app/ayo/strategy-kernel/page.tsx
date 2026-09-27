import type { Metadata } from "next";
import Link from "next/link";

import Disclaimer from "@/components/Disclaimer";
import StrategyKernelBuilder from "@/components/ayo/StrategyKernelBuilder";

export const metadata: Metadata = {
  title: "Strategy Kernel Builder | Ayo by AYAM",
  description: "Use Ayo to turn a business problem into a diagnosis, guiding policy, and actions.",
};

export default function StrategyKernelPage() {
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
      <StrategyKernelBuilder />
      <Disclaimer />
    </main>
  );
}
