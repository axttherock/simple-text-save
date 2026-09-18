import Link from "next/link";

export default function TermsOfService() {
  return (
    <main className="shell prose stack-sm">
      <p className="fine">
        <Link href="/">← Back to Ayam</Link>
      </p>

      <h1>Terms of Service</h1>
      <p className="mono-fine">Last updated 18 September 2026</p>

      <h2>1. Nature of the service</h2>
      <p>
        Ayam (Global Business Brain) provides evidence-driven business decision intelligence. It
        aggregates and analyses public data from sources such as the World Bank, FRED, and open web
        search to produce structured business analysis.
      </p>

      <h2>2. Not professional advice</h2>
      <p>
        The analysis, estimates, and data provided by Ayam are for informational and planning purposes
        only. <strong>Ayam does not provide legal, financial, accounting, or investment advice.</strong>{" "}
        Consult qualified professionals before making major financial or legal decisions.
      </p>

      <h2>3. Accuracy of information</h2>
      <p>
        While Ayam uses strict relevance gates and evidence tagging to prevent fabrication, it relies
        on third-party data. We cannot guarantee the absolute accuracy, completeness, or timeliness of
        data retrieved from the web or public APIs.
      </p>

      <h2>4. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, Ayam and its creators shall not be liable for any
        indirect, incidental, special, consequential, or punitive damages, or any loss of profits or
        revenue, arising from your use of the service or reliance on its analysis.
      </p>
    </main>
  );
}
