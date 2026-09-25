import Image from "next/image";
import Link from "next/link";

import Disclaimer from "@/components/Disclaimer";
import { CalculatorCard } from "@/components/ayi";
import { AYI_CALCULATORS } from "@/lib/ayi/catalog";

export const metadata = {
  title: "Meet Ayi - Seven simple business calculators | AYAM",
  description:
    "Seven free, instant business calculators with transparent arithmetic and no AI guessing.",
};

export default function MeetAyiPage() {
  return (
    <main className="shell ayi-shell">
      <nav className="ayi-nav">
        <Link href="/">← Back to Ayam</Link>
        <span className="mono-fine">Unlimited · Instant · No sign-up</span>
      </nav>

      <header className="ayi-hero enter">
        <div className="ayi-hero-mark">
          <Image src="/guide.png" alt="Ayi, the fluffy financer" width={104} height={104} priority />
        </div>
        <div>
          <p className="label">Seven simple questions, seven honest answers</p>
          <h1>Meet Ayi, the fluffy financer.</h1>
          <p>
            Big businesses pay smart people a lot of money to answer questions like these. Ayi turns
            those same questions into simple calculators — type in your own numbers, and Ayi tells
            you exactly what to do. No finance degree. No guessing.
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
              icon={calculator.icon}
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
