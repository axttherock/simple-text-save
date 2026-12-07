// Site-wide constants and the per-page <head> helper (title, description, canonical, share tags).
export const SITE = "https://ayam-strategies.vercel.app";
export const SITE_NAME = "AYAM Strategies";
export const MAIL = "ayam.analytics@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/akshatsinghchauhan";
export const X_URL = "https://x.com/AyamStrategies";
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
