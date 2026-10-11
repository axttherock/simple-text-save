import Link from "next/link";

import Disclaimer from "@/components/Disclaimer";
import OwlMascot from "@/components/OwlMascot";
import { CalculatorCard } from "@/components/ayi";
import { AYI_CALCULATORS } from "@/lib/ayi/catalog";

export const metadata = {
  title: "Meet Ayi - Nine simple business calculators | AYAM",
  description:
    "Nine free, instant business calculators with transparent arithmetic and no AI guessing.",
};

export default function MeetAyiPage() {
  return (
    <main className="shell ayi-shell">
      <nav className="ayi-nav">
        <Link href="/">← Back to Ayam</Link>
        <span className="mono-fine">Unlimited · Instant · No sign-up</span>
      </nav>

      <header className="ayi-hero enter">
        <OwlMascot character="ayi" size={88} ariaHidden={false} />
        <div>
          <p className="label">Ayi</p>
          <h1>Ayi does the arithmetic and shows the working.</h1>
          <p>
            Type in your own numbers. Ayi tells you what the figure is, and what it is not. No sign-up.
            Nothing is sent to an AI service.
          </p>
        </div>
      </header>

      <div className="ayi-free-note note note-sage">
        <strong>Unlimited. Instant. No sign-up.</strong> Your numbers stay in this page and are never
        sent to an AI service.
      </div>

      <section className="ayi-card-grid" aria-labelledby="ayi-calculators-heading">
        <div className="ayi-section-heading">
          <p className="label">Choose one question</p>
          <h2 id="ayi-calculators-heading">What would you like to work out?</h2>
        </div>
        <div className="ayi-card-grid-items">
          {AYI_CALCULATORS.map((calculator) => (
            <CalculatorCard
              key={calculator.slug}
              iconSrc={calculator.iconSrc}
              title={calculator.title}
              description={calculator.description}
              href={`/ayi/${calculator.slug}`}
            />
          ))}
        </div>
      </section>

      <Disclaimer variant="ayi" />
    </main>
  );
}
