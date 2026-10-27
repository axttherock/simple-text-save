import { useI18nStart } from "@/lib/i18n/use";
import { createFileRoute, Link } from "@tanstack/react-router";

const MAIL = "axtsam30@gmail.com";
const MAIL_ALT = "akshatsinghchauhan38@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      { title: "Privacy · AYAM Strategies" },
      {
        name: "description",
        content: "How AYAM Strategies handles contact details and business numbers you share.",
      },
    ],
  }),
});

function PrivacyPage() {
  useI18nStart();
  return (
    <div className="ob-root">
      <header className="ob-nav">
        <Link className="ob-mark" to="/">
          <img src="/ayam-logo.png" alt="AYAM Strategies" width={110} height={44} />
        </Link>
        <nav className="ob-nav-links">
          <Link to="/" className="ob-nav-hide-sm">Home</Link>
          <Link to="/first-look" className="ob-nav-pill ob-nav-hide-xs">First Look</Link>
          <a href="/#book">
            <span className="a-long">Request a private consultation</span>
            <span className="a-short">Request a consultation</span>
          </a>
        </nav>
      </header>
      <main className="ob-method" style={{ paddingBottom: 80 }}>
        <p className="ob-kicker">Privacy</p>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", margin: 0, maxWidth: "18ch" }}>
          Plain rules for your details and your numbers.
        </h1>
        <div className="ob-glass" style={{ padding: 28, marginTop: 28, maxWidth: 640 }}>
          <p>
            AYAM Strategies is run by Akshat Singh Chauhan. This is a short, plain notice about your details and your
            numbers.
          </p>
          <div className="ob-privacy-key">
            <p>
              <strong>Your data is never used to train AI models.</strong>
            </p>
            <p>
              <strong>I check and approve everything.</strong> AI may help with drafts, but nothing goes out without my review.
            </p>
            <p>An NDA or a data processing agreement can be signed on request.</p>
          </div>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>What I collect</h2>
          <p>
            When you request a consultation or write in, I keep your name, email, the decision you describe, and the two
            ranges you choose. I do not ask for full books, passwords or payment details on first contact.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>What I do with it</h2>
          <p>
            I use it only to reply to you and, if we work together, to deliver the Decision Plan. I do not sell
            lists. I do not publish your work as a case study unless you agree in writing.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>Where your files are kept, and for how long</h2>
          <p>
            Client files are stored only on my own laptop. They are deleted once all related documents have been
            delivered to you.
          </p>
          <p>
            Consultation requests stay in my inbox while they are useful for the conversation. You can ask me to delete a
            message thread at any time by writing to either address below.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>Analytics</h2>
          <p>
            The site uses privacy-friendly analytics (Vercel Analytics) without advertising cookies. It shows which pages
            help owners request a consultation. It does not build an advertising profile of you.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>Your rights, wherever you are</h2>
          <p>
            I aim to respect the main privacy laws for the places I work with: the GDPR (European Union), the UK GDPR,
            PIPEDA (Canada), the Australian Privacy Act and the CCPA (California). You can ask to see, correct or delete
            the details I hold about you. Write to either address below.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>Contact</h2>
          <p>
            <a href={`mailto:${MAIL}`}>{MAIL}</a>
            <br />
            <a href={`mailto:${MAIL_ALT}`}>{MAIL_ALT}</a>
            <br />
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </p>
          <p className="ob-note" style={{ marginTop: 24 }}>
            Last updated: 15 October 2026.
          </p>
        </div>
      </main>
    </div>
  );
}
