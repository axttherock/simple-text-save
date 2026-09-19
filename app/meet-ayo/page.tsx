import Image from "next/image";
import Link from "next/link";
import AyoChat from "@/components/AyoChat";
import Disclaimer from "@/components/Disclaimer";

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
        <span className="mono-fine">Private session · No account</span>
      </nav>

      <header className="ayo-hero enter">
        <div className="ayo-hero-mark">
          <Image src="/guide.png" alt="Ayo, the consulting owl" width={92} height={92} priority />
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

      <AyoChat />
      <Disclaimer />
    </main>
  );
}

