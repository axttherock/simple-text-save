export type CountryPrice = {
  code: string;
  name: string;
  flag: string;
  currency: string;
  review: string;
  reviewTest: string;
  rollout: string;
  dental?: string;
  anchor: string;
  tax: string;
  why: string;
};

const EU = "Prices exclude VAT. Invoiced in EUR.";
const EUR_DE = "Set against published senior strategy day rates in Germany, the Netherlands, and Ireland, the highest in the EU.";

export const COUNTRIES: CountryPrice[] = [
  { code: "US", name: "United States", flag: "🇺🇸", currency: "USD", review: "$4,000", reviewTest: "$8,000", rollout: "$14,000", dental: "$4,500", anchor: "$2,000", tax: "Invoiced in USD.", why: "Sits inside published US price ranges for feasibility studies and fractional CFO work." },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", currency: "GBP", review: "£3,000", reviewTest: "£6,000", rollout: "£10,500", dental: "£3,500", anchor: "£1,500", tax: "Prices exclude VAT. Invoiced in GBP.", why: "About four days at published UK rates for experienced strategy consultants." },
  { code: "DE", name: "Germany", flag: "🇩🇪", currency: "EUR", review: "€3,800", reviewTest: "€7,500", rollout: "€13,000", anchor: "€1,800", tax: EU, why: EUR_DE },
  { code: "AT", name: "Austria", flag: "🇦🇹", currency: "EUR", review: "€3,800", reviewTest: "€7,500", rollout: "€13,000", anchor: "€1,800", tax: EU, why: "Grouped with Germany, a similar market. I found no Austria-specific benchmark." },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", currency: "EUR", review: "€3,800", reviewTest: "€7,500", rollout: "€13,000", anchor: "€1,800", tax: EU, why: "Set against published Dutch day rates for strategy consultants." },
  { code: "BE", name: "Belgium", flag: "🇧🇪", currency: "EUR", review: "€3,800", reviewTest: "€7,500", rollout: "€13,000", anchor: "€1,800", tax: EU, why: "Set against published Belgian day rates for strategy consultants." },
  { code: "IE", name: "Ireland", flag: "🇮🇪", currency: "EUR", review: "€3,800", reviewTest: "€7,500", rollout: "€13,000", anchor: "€1,800", tax: EU, why: "Set against published Irish consulting day rates and fractional CFO fees." },
  { code: "FR", name: "France", flag: "🇫🇷", currency: "EUR", review: "€3,200", reviewTest: "€6,500", rollout: "€11,000", anchor: "€1,500", tax: EU, why: "Published French strategy day rates run about 30% below Germany's." },
  { code: "IT", name: "Italy", flag: "🇮🇹", currency: "EUR", review: "€3,200", reviewTest: "€6,500", rollout: "€11,000", anchor: "€1,500", tax: EU, why: "Grouped with France. I found no Italy-specific benchmark." },
  { code: "ES", name: "Spain", flag: "🇪🇸", currency: "EUR", review: "€2,400", reviewTest: "€4,800", rollout: "€8,500", anchor: "€1,000", tax: EU, why: "Published Spanish strategy day rates are the lowest of the markets I serve." },
  { code: "PT", name: "Portugal", flag: "🇵🇹", currency: "EUR", review: "€2,400", reviewTest: "€4,800", rollout: "€8,500", anchor: "€1,000", tax: EU, why: "Grouped with Spain, a comparable wage level. I found no Portugal-specific benchmark." },
  { code: "CA", name: "Canada", flag: "🇨🇦", currency: "CAD", review: "C$5,000", reviewTest: "C$10,000", rollout: "C$17,500", anchor: "C$2,500", tax: "Plus GST/HST where applicable. Invoiced in CAD.", why: "Set against published Canadian virtual CFO and project fees, slightly below the US price at today's exchange rate." },
  { code: "DK", name: "Denmark", flag: "🇩🇰", currency: "DKK", review: "DKK 28,000", reviewTest: "DKK 56,000", rollout: "DKK 98,000", anchor: "DKK 14,000", tax: "Prices exclude VAT (moms). Invoiced in DKK.", why: "Set against published Danish consultant hourly rates." },
  { code: "SE", name: "Sweden", flag: "🇸🇪", currency: "SEK", review: "SEK 40,000", reviewTest: "SEK 80,000", rollout: "SEK 140,000", anchor: "SEK 20,000", tax: "Prices exclude VAT (moms). Invoiced in SEK.", why: "Set against published Swedish rate ceilings for senior management consultants." },
  { code: "NO", name: "Norway", flag: "🇳🇴", currency: "NOK", review: "NOK 42,000", reviewTest: "NOK 85,000", rollout: "NOK 150,000", anchor: "NOK 20,000", tax: "Prices exclude VAT (MVA). Invoiced in NOK.", why: "Set against the published average Norwegian consultant rate." },
  { code: "FI", name: "Finland", flag: "🇫🇮", currency: "EUR", review: "€3,400", reviewTest: "€6,800", rollout: "€12,000", anchor: "€1,600", tax: EU, why: "Between the French and German price levels, based on published Finnish consulting rates." },
  { code: "IS", name: "Iceland", flag: "🇮🇸", currency: "ISK", review: "ISK 550,000", reviewTest: "ISK 1,100,000", rollout: "ISK 1,900,000", anchor: "ISK 250,000", tax: "Prices exclude VAT. Invoiced in ISK.", why: "The Nordic euro price converted to ISK. I found no Iceland-specific benchmark." },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", currency: "AED", review: "AED 14,000", reviewTest: "AED 28,000", rollout: "AED 48,000", dental: "AED 16,000", anchor: "AED 7,500", tax: "Prices exclude 5% VAT. Invoiced in AED.", why: "Set against published fixed fees for focused feasibility work in Dubai." },
  { code: "SG", name: "Singapore", flag: "🇸🇬", currency: "SGD", review: "S$4,800", reviewTest: "S$9,500", rollout: "S$16,500", anchor: "S$2,500", tax: "Plus GST where applicable. Invoiced in SGD.", why: "The US price at today's exchange rate, less 10%. I found no Singapore benchmark for project strategy work." },
];

export const DEFAULT_COUNTRY = "US";
export const COUNTRY_KEY = "ayam-country";

const ALIAS: Record<string, string> = { UK: "GB" };

export function findCountry(code: string | null | undefined): CountryPrice | undefined {
  if (!code) return undefined;
  const c = code.trim().toUpperCase();
  return COUNTRIES.find((x) => x.code === (ALIAS[c] ?? c));
}
