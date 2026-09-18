import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <main className="shell prose stack-sm">
      <p className="fine">
        <Link href="/">← Back to Ayam</Link>
      </p>

      <h1>Privacy Policy</h1>
      <p className="mono-fine">Last updated 18 September 2026</p>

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
        We do not use your questions, business profile, or generated strategies to train foundation
        AI models. Your business strategy is your own.
      </p>

      <h2>4. Your decision journal</h2>
      <p>
        Ayam keeps a journal of the questions you asked, the recommendation it gave, and anything you
        record about how the decision turned out. Like your profile, this journal is stored only in
        this browser on this device. It is never uploaded, shared, or used to train anything.
      </p>

      <h2>5. Data deletion</h2>
      <p>
        Because your profile and journal live entirely on your device, you have complete control over
        them. Delete your profile at any time with &ldquo;Clear&rdquo; on the context pill on the main
        page, delete your journal with &ldquo;Delete journal&rdquo; at the bottom of it, or clear your
        browser&rsquo;s local storage to remove everything.
      </p>
    </main>
  );
}
