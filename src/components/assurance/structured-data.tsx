// schema.org business details for search engines and AI assistants. Not visible on the page.
import { findCountry } from "@/lib/country-pricing";

const SITE = "https://ayam-strategies.vercel.app";

const usd = (price: string) => price.replace(/[^0-9.]/g, "");

export function StructuredData({ faq }: { faq: string[][] }) {
  const us = findCountry("US");
  const plans: [string, string, string][] = us
    ? [
        ["Decision Diagnostic", us.diagnostic ?? "", "Five business days, entirely in writing: a written go, wait, or stop, credited toward a full Review within 60 days."],
        ["Review", us.review, "One decision, checked on paper: the numbers, the risks, and a clear go, wait, or stop."],
        ["Review + Test", us.reviewTest, "Everything in Review, plus one small test before the big spend."],
        ["Assured Rollout", us.rollout, "Everything in Review + Test, plus a staged rollout written out step by step."],
      ]
    : [];

  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${SITE}/#business`,
      name: "AYAM Strategies",
      url: `${SITE}/`,
      logo: `${SITE}/brand/as-monogram.svg`,
      image: `${SITE}/og.jpg`,
      description:
        "Business consulting for owner-led businesses: an independent, fixed-fee second brain for a lease, loan, key hire, expansion, big purchase or pricing change, with a written go, wait, or stop.",
      email: "ayam.analytics@gmail.com",
      slogan: "Your second brain",
      areaServed: "Worldwide",
      knowsAbout: ["Business decision analysis", "Small business strategy", "Feasibility review", "Expansion planning", "Pricing decisions"],
      founder: {
        "@type": "Person",
        name: "Akshat Singh Chauhan",
        jobTitle: "Consultant and founder",
        sameAs: ["https://www.linkedin.com/in/akshatsinghchauhan"],
      },
      sameAs: ["https://www.linkedin.com/in/akshatsinghchauhan", "https://x.com/AyamStrategies"],
      makesOffer: plans.map(([name, price, description]) => ({
        "@type": "Offer",
        name,
        description,
        price: usd(price),
        priceCurrency: "USD",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      data-no-i18n
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
