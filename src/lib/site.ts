// Site-wide constants and the per-page <head> helper (title, description, canonical, share tags).
export const SITE = "https://ayam-strategies.vercel.app";
export const SITE_NAME = "AYAM Strategies";
export const MAIL = "ayam.analytics@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";
export const X_URL = "https://x.com/AyamStrategies";
/** Reused word for word in pricing, the FAQ and the footer. Never publish bank account numbers on the site. */
export const PAYMENT_LINE =
  "Payment by bank transfer in USD, GBP, EUR and other currencies after signed engagement and invoice. Local bank details shared in invoice pack. No card needed.";
export const CONTACT_LINE = "Start with up to three questions";
/** Owner-supplied registration line. Add the GSTIN only when the owner supplies it. */
export const PROOF_LINE = `AYAM Strategies is a proprietorship of Akshat Singh Chauhan, MBA. Udyam UDYAM-DL-09-0057647. Contact ${MAIL}.`;
export const CASES_LABEL = "These cases come from complimentary engagements. Names removed.";
export const DISCLAIMER =
  "AYAM Strategies provides business decision analysis only. It is not legal, tax, accounting, or investment advice, and it is not an audit or a formal financial review. Final decisions stay with you.";

export function pageHead({ title, description, path, noindex }: { title: string; description: string; path: string; noindex?: boolean }) {
  const url = `${SITE}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
