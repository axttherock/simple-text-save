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
  return (
    <div className="ob-root">
      <header className="ob-nav">
        <Link className="ob-mark" to="/">
          AYAM
        </Link>
        <nav className="ob-nav-links">
          <Link to="/">Home</Link>
          <a href="/#book">Book a 20-minute call</a>
        </nav>
      </header>
      <main className="ob-method" style={{ paddingBottom: 80 }}>
        <p className="ob-kicker">Privacy</p>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", margin: 0, maxWidth: "18ch" }}>
          Plain rules for your details and your numbers.
        </h1>
        <div className="ob-glass" style={{ padding: 28, marginTop: 28, maxWidth: 640 }}>
          <p>
            AYAM Strategies is a solo desk run by Akshat Singh Chauhan. This page is a short, honest notice — not a
            lawyer’s wall of text.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>What I collect</h2>
          <p>
            When you book a call or write in, I keep your name, email, and the decision you describe, so I can reply.
            I do not ask for full books, passwords, or payment details on the first contact.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>What I do with it</h2>
          <p>
            I use that information only to answer you and, if we work together, to deliver the Decision Contract. I do
            not sell lists. I do not use your numbers to train a public model. I do not publish your work as a case study
            unless you ask me to in writing.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>Analytics</h2>
          <p>
            The site uses privacy-friendly analytics (Vercel Analytics) without advertising cookies, so I can see which
            pages help owners book a call. It does not build an ad profile of you.
          </p>
          <h2 style={{ fontSize: 22, marginTop: 28 }}>How long I keep it</h2>
          <p>
            Booking messages stay in my inbox while they are useful for the conversation. You can ask me to delete a
            message thread by writing to either address below.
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
            Last updated: 14 October 2026.
          </p>
        </div>
      </main>
    </div>
  );
}
