import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <main className="shell prose stack-sm">
      <p className="fine">
        <Link href="/">← Back to Ayam</Link>
      </p>

      <h1>Privacy Policy</h1>
      <p className="mono-fine">Last updated 3 October 2026</p>

      <h2>1. Your business profile stays with you</h2>
      <p>
        Ayam is built for small and medium businesses, and we believe your business strategy
        shouldn&rsquo;t be harvested for data. When you fill out your business profile (industry,
        category, location, goal), <strong>that data is stored locally on your device</strong> using{" "}
        <code>localStorage</code>. It is never stored in a central Ayam database.
      </p>

      <h2>2. What we send to partners</h2>
      <p>
        To provide evidence-backed analysis, we send your question and business context to external
        data providers (such as the Tavily Search API, the World Bank API, and FRED). These partners
        only receive the context needed to run the search. They do not receive information that
        identifies you personally.
      </p>

      <h2>3. No AI training</h2>
      <p>
        Ayam does not use your questions, business profile, or generated strategies to build its own
        training dataset. Meet Ayo sends the recent conversation and relevant business context to an AI
        model provider to generate the reply. Provider handling is governed by the provider account and
        data-control settings configured by the site operator. Your business strategy remains your own.
      </p>

      <h2>4. Your decision journal</h2>
      <p>
        Ayam keeps a journal of the questions you asked, the recommendation it gave, and anything you
        record about how the decision turned out. Like your profile, this journal is stored only in
        this browser on this device. It is never uploaded, shared, or used to train anything.
      </p>

      <h2>5. Meet Ayo conversations</h2>
      <p>
        Meet Ayo keeps the visible conversation and answers entered into its guided tools in the current
        browser session. Ayam does not write that content to its own database. The recent conversation or
        guided-tool answers, saved profile context, and—during chat—live-research excerpts are transmitted
        to the configured AI provider for each reply. Closing or refreshing the page clears the visible
        chat and guided-tool answers.
      </p>

      <h2>6. Decision Contracts</h2>
      <p>
        When you choose &ldquo;Create Decision Contract,&rdquo; the completed Ayo conversation or
        Pressure-Test context is sent once more to the configured AI provider to draft the contract.
        You review and edit that draft before saving. Saved Decision Contracts—including any actual
        outcome, changed conditions, outcome comparison, or lesson you add later—remain in this
        browser&apos;s local storage and are not uploaded to an AYAM database. Clearing browser storage
        removes these records.
      </p>
      <p>
        The decision timeline and calibration summaries are calculated on your device from the saved
        Decision Contracts and earlier decision-journal records in this browser. Assumption checks,
        threshold results, lesson themes, timing, and outcome comparisons stay local and are not sent
        to an AI provider. Calendar reminders are generated in the browser without decision text;
        importing one may cause your chosen calendar provider to sync that generic reminder.
      </p>

      <h2>7. Anonymous usage analytics</h2>
      <p>
        Ayam uses privacy-focused Vercel Web Analytics for anonymous, aggregated page views. It does
        not use advertising cookies or build a profile that follows you across websites. For Ayi,
        the site also records only an allowlisted calculator name and interaction stage—opened,
        started, completed, explanation opened, advisory link clicked, or exit stage—in operational
        logs. Calculator values, checklist answers, conversation text, names, email addresses, and
        other identifiers are never included in these usage events.
      </p>
      <p>
        For the Decision Contract review loop, the site records only an allowlisted lifecycle event
        such as contract saved, review page opened, review saved, overdue reviews presented, calendar
        reminder downloaded, print requested, or timeline opened. These events contain no contract ID,
        dates, counts, decision text, outcome, lesson, profile data, or other custom fields.
      </p>

      <h2>8. Data deletion</h2>
      <p>
        Because your profile, journal, and saved Decision Contracts live entirely on your device,
        you have complete control over them. Delete your profile at any time with &ldquo;Clear&rdquo; on the context pill on the main
        page, delete your journal with &ldquo;Delete journal&rdquo; at the bottom of it, or clear your
        browser&rsquo;s local storage to remove everything.
      </p>

      <h2>9. Abuse protection and operational logs</h2>
      <p>
        To keep Meet Ayo available, the server temporarily keeps a one-way fingerprint derived from
        the connection address and a request count. This lives only in server memory and expires after
        ten minutes; Ayam does not place the address or fingerprint in its database. Operational logs
        may record response time, source count, token counts, status codes, and provider request IDs,
        but they do not include the conversation text.
      </p>
    </main>
  );
}
