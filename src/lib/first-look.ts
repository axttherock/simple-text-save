/** Shared First Look form schema: used by the page (client) and /api/first-look (server). */
export const REVENUE = ["Under 250k", "250k–1M", "1M–5M", "5M–20M", "20M+", "Prefer not to say"] as const;
export const CATEGORY = [
  "Expansion / new location",
  "Pricing",
  "Hiring",
  "New product or service",
  "Channel / wholesale",
  "Investment / capex",
  "Other",
] as const;
export const TIMELINE = ["Within 30 days", "1–3 months", "3–6 months", "Exploring"] as const;
export const COUNTRIES = [
  "United States", "Canada", "United Kingdom", "Ireland", "Australia", "New Zealand",
  "Finland", "Sweden", "Norway", "Denmark", "Iceland", "Germany", "Austria", "Switzerland",
  "Netherlands", "Belgium", "France", "Spain", "Portugal", "Italy", "India", "United Arab Emirates",
  "Singapore", "Other",
] as const;
export const FREE_MAIL = [
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "hotmail.com", "outlook.com", "live.com", "msn.com",
  "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "gmx.de", "mail.com", "yandex.com",
  "zoho.com", "web.de", "rediffmail.com",
];
export const MIN_FILL_MS = 4000;
export const DESC_MIN = 30;
export const DESC_MAX = 2000;

export type FirstLookInput = {
  name: string; email: string; company: string; website: string; country: string;
  revenue: string; category: string; timeline: string; challenge: string;
  hp?: string; startedAt?: number;
};
export type FieldErrors = Partial<Record<keyof FirstLookInput, string>>;

export const isFreeMail = (email: string) => FREE_MAIL.includes((email.split("@")[1] || "").toLowerCase().trim());

export function normalizeUrl(v: string): string {
  const s = v.trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

export function validate(d: FirstLookInput): FieldErrors {
  const e: FieldErrors = {};
  const len = (s: string) => s.trim().length;
  if (len(d.name) < 2 || len(d.name) > 120) e.name = "Please add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim()) || len(d.email) > 160) e.email = "Please add a valid email address.";
  if (len(d.company) < 2 || len(d.company) > 160) e.company = "Please add your company name.";
  const url = normalizeUrl(d.website);
  if (url) {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".") || url.length > 200) throw new Error();
    } catch {
      e.website = "Please add a valid website, like example.com.";
    }
  }
  if (!(COUNTRIES as readonly string[]).includes(d.country)) e.country = "Please choose a country.";
  if (!(REVENUE as readonly string[]).includes(d.revenue)) e.revenue = "Please choose a revenue range.";
  if (!(CATEGORY as readonly string[]).includes(d.category)) e.category = "Please choose a decision category.";
  if (!(TIMELINE as readonly string[]).includes(d.timeline)) e.timeline = "Please choose a timeline.";
  const c = len(d.challenge);
  if (c < DESC_MIN) e.challenge = `Please describe the decision in at least ${DESC_MIN} characters.`;
  else if (c > DESC_MAX) e.challenge = `Please keep it under ${DESC_MAX} characters.`;
  return e;
}
