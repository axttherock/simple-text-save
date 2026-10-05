import Link from "next/link";
import AyoChat from "@/components/AyoChat";
import Disclaimer from "@/components/Disclaimer";
import OwlMascot from "@/components/OwlMascot";
import ToolIcon from "@/components/ToolIcon";
import { AYO_TOOL_ICONS } from "@/lib/tool-icons";

export const metadata = {
  title: "Meet Ayo - Your business adviser | AYAM",
  description:
    "Talk through a difficult business decision with Ayo, a plain-spoken adviser grounded in evidence and practical business judgment.",
};

export default function MeetAyoPage() {
  return (
    <main className="shell ayo-shell">
      <nav className="ayo-nav">
        <Link href="/">← Back to Ayam</Link>
        <div className="row">
          <Link href="/decisions">Your decisions</Link>
          <Link href="/ayo/decision-contracts">Saved Decision Contracts</Link>
          <span className="mono-fine">Private session · No account</span>
        </div>
      </nav>

      <header className="ayo-hero enter">
        <div className="ayo-hero-mark">
          <OwlMascot character="ayo" mood="thinking" size={92} />
        </div>
        <div>
          <p className="label">A thoughtful second chair</p>
          <h1>Meet Ayo, the consulting owl.</h1>
          <p>
            Bring a messy business problem. Ayo will help you find the real decision, work through the
            numbers, challenge assumptions, and leave you with a practical next move.
          </p>
        </div>
      </header>

      <div className="ayo-boundary note note-sage">
        Ayo uses live public research when it is available and labels examples and assumptions. She supports
        your judgment; she does not replace legal, tax, accounting, or regulated financial advice.
      </div>

      <section className="ayo-guided-tools" aria-labelledby="ayo-guided-tools-heading">
        <div className="ayi-section-heading">
          <p className="label">Guided tools with Ayo</p>
          <h2 id="ayo-guided-tools-heading">Work through a decision step by step</h2>
          <p>
            These two tools are AI-assisted. Your answers are sent to Ayo&apos;s configured AI
            provider for analysis and are not written to an AYAM database.
          </p>
        </div>
        <div className="ayo-guided-grid">
          <article className="ayo-guided-card">
            <div className="ayo-guided-card-heading">
              <span className="ayi-calculator-card-icon" aria-hidden="true">
                <ToolIcon src={AYO_TOOL_ICONS.strategyKernel} sizes="48px" />
              </span>
              <span className="badge badge-assumption">Guided · AI-assisted</span>
            </div>
            <h3>Strategy Kernel Builder</h3>
            <p>Shape a messy problem into a diagnosis, guiding policy, and coherent actions.</p>
            <Link className="btn btn-ghost btn-inline" href="/ayo/strategy-kernel">
              Start guided tool <span aria-hidden="true">→</span>
            </Link>
          </article>
          <article className="ayo-guided-card">
            <div className="ayo-guided-card-heading">
              <span className="ayi-calculator-card-icon" aria-hidden="true">
                <ToolIcon src={AYO_TOOL_ICONS.decisionPressureTest} sizes="48px" />
              </span>
              <span className="badge badge-assumption">Guided · AI-assisted</span>
            </div>
            <h3>Decision Pressure-Test</h3>
            <p>Check a decision for sunk costs, unsupported confidence, and false urgency.</p>
            <Link className="btn btn-ghost btn-inline" href="/ayo/decision-pressure-test">
              Start guided tool <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      <AyoChat />
      <Disclaimer />
    </main>
  );
}
