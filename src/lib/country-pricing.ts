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
  { code: "JP", name: "Japan", flag: "🇯🇵", currency: "JPY", review: "¥570,000", reviewTest: "¥1,140,000", rollout: "¥1,990,000", anchor: "¥280,000", tax: "Prices exclude consumption tax. Invoiced in JPY.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No Japan-specific benchmark yet." },
  { code: "KR", name: "South Korea", flag: "🇰🇷", currency: "KRW", review: "₩4,800,000", reviewTest: "₩9,700,000", rollout: "₩17,000,000", anchor: "₩2,400,000", tax: "Prices exclude VAT. Invoiced in KRW.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No Korea-specific benchmark yet." },
  { code: "CN", name: "China", flag: "🇨🇳", currency: "CNY", review: "CN¥24,000", reviewTest: "CN¥48,000", rollout: "CN¥84,000", anchor: "CN¥12,000", tax: "Prices exclude VAT. Invoiced in CNY.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No China-specific benchmark yet." },
  { code: "AU", name: "Australia", flag: "🇦🇺", currency: "AUD", review: "A$5,200", reviewTest: "A$10,400", rollout: "A$18,200", anchor: "A$2,600", tax: "Plus GST where applicable. Invoiced in AUD.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No local benchmark yet." },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿", currency: "NZD", review: "NZ$6,400", reviewTest: "NZ$12,800", rollout: "NZ$22,400", anchor: "NZ$3,200", tax: "Plus GST where applicable. Invoiced in NZD.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No local benchmark yet." },
  { code: "HK", name: "Hong Kong", flag: "🇭🇰", currency: "HKD", review: "HK$28,000", reviewTest: "HK$56,000", rollout: "HK$98,000", anchor: "HK$14,000", tax: "Invoiced in HKD.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No local benchmark yet." },
  { code: "TW", name: "Taiwan", flag: "🇹🇼", currency: "TWD", review: "NT$120,000", reviewTest: "NT$240,000", rollout: "NT$420,000", anchor: "NT$60,000", tax: "Prices exclude business tax. Invoiced in TWD.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No local benchmark yet." },
  { code: "IL", name: "Israel", flag: "🇮🇱", currency: "ILS", review: "₪11,000", reviewTest: "₪22,000", rollout: "₪38,500", anchor: "₪5,500", tax: "Prices exclude VAT. Invoiced in ILS.", why: "The US price at today's exchange rate, less 10%, the same method as Singapore. No local benchmark yet." },
  { code: "CH", name: "Switzerland", flag: "🇨🇭", currency: "CHF", review: "CHF 4,000", reviewTest: "CHF 8,000", rollout: "CHF 14,000", anchor: "CHF 2,000", tax: "Prices exclude VAT. Invoiced in CHF.", why: "The same figures as the US price, in Swiss francs." },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", currency: "SAR", review: "SAR 14,000", reviewTest: "SAR 28,000", rollout: "SAR 48,000", anchor: "SAR 7,000", tax: "Prices exclude VAT. Invoiced in SAR.", why: "Set at the same level as the UAE fees, a comparable Gulf market." },
  { code: "PL", name: "Poland", flag: "🇵🇱", currency: "PLN", review: "PLN 10,000", reviewTest: "PLN 20,000", rollout: "PLN 35,000", anchor: "PLN 5,000", tax: "Prices exclude VAT. Invoiced in PLN.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "MY", name: "Malaysia", flag: "🇲🇾", currency: "MYR", review: "RM11,000", reviewTest: "RM22,000", rollout: "RM38,500", anchor: "RM5,500", tax: "Plus SST where applicable. Invoiced in MYR.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "BR", name: "Brazil", flag: "🇧🇷", currency: "BRL", review: "R$13,500", reviewTest: "R$27,000", rollout: "R$47,000", anchor: "R$6,500", tax: "Taxes as applicable. Invoiced in BRL.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "MX", name: "Mexico", flag: "🇲🇽", currency: "MXN", review: "MX$50,000", reviewTest: "MX$100,000", rollout: "MX$175,000", anchor: "MX$25,000", tax: "Prices exclude VAT. Invoiced in MXN.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "CL", name: "Chile", flag: "🇨🇱", currency: "CLP", review: "CLP 2,600,000", reviewTest: "CLP 5,200,000", rollout: "CLP 9,100,000", anchor: "CLP 1,300,000", tax: "Prices exclude VAT. Invoiced in CLP.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "CO", name: "Colombia", flag: "🇨🇴", currency: "COP", review: "COP 8,500,000", reviewTest: "COP 17,000,000", rollout: "COP 30,000,000", anchor: "COP 4,200,000", tax: "Prices exclude VAT. Invoiced in COP.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "PE", name: "Peru", flag: "🇵🇪", currency: "PEN", review: "S/ 9,200", reviewTest: "S/ 18,400", rollout: "S/ 32,200", anchor: "S/ 4,600", tax: "Prices exclude VAT. Invoiced in PEN.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet." },
  { code: "AR", name: "Argentina", flag: "🇦🇷", currency: "USD", review: "US$2,700", reviewTest: "US$5,400", rollout: "US$9,400", anchor: "US$1,400", tax: "Invoiced in USD.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet. Priced in USD because the local currency moves quickly." },
  { code: "TR", name: "Türkiye", flag: "🇹🇷", currency: "USD", review: "US$2,700", reviewTest: "US$5,400", rollout: "US$9,400", anchor: "US$1,400", tax: "Invoiced in USD.", why: "Grouped with Spain's price level (about two thirds of the US price at today's exchange rate). No local benchmark yet. Priced in USD because the local currency moves quickly." },
  { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", review: "₹85,000", reviewTest: "₹170,000", rollout: "₹297,500", anchor: "₹42,500", tax: "Plus GST where applicable. Invoiced in INR.", why: "Calibrated against published Indian management consulting and virtual CFO advisory benchmarks." },
];

export const DEFAULT_COUNTRY = "US";
export const COUNTRY_KEY = "ayam-country";

const ALIAS: Record<string, string> = { UK: "GB" };

export function findCountry(code: string | null | undefined): CountryPrice | undefined {
  if (!code) return undefined;
  const c = code.trim().toUpperCase();
  return COUNTRIES.find((x) => x.code === (ALIAS[c] ?? c));
}
