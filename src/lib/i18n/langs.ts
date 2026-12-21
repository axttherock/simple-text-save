/** Site languages. `html` is the value written to <html lang>. */
export const LANGS = [
  { code: "en", html: "en", name: "English" },
  { code: "fr", html: "fr", name: "Français" },
  { code: "de", html: "de", name: "Deutsch" },
  { code: "es", html: "es-ES", name: "Español" },
  { code: "es419", html: "es-419", name: "Español" },
  { code: "it", html: "it", name: "Italiano" },
  { code: "nl", html: "nl", name: "Nederlands" },
  { code: "pt", html: "pt-PT", name: "Português" },
  { code: "ptbr", html: "pt-BR", name: "Português" },
  { code: "sv", html: "sv", name: "Svenska" },
  { code: "nb", html: "nb", name: "Norsk bokmål" },
  { code: "da", html: "da", name: "Dansk" },
  { code: "fi", html: "fi", name: "Suomi" },
  { code: "pl", html: "pl", name: "Polski" },
  { code: "tr", html: "tr", name: "Türkçe" },
  { code: "ar", html: "ar", name: "العربية" },
  { code: "zh", html: "zh-Hans", name: "简体中文" },
  { code: "zht", html: "zh-Hant", name: "繁體中文" },
  { code: "ja", html: "ja", name: "日本語" },
  { code: "ko", html: "ko", name: "한국어" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export const SUPPORTED = LANGS.map((l) => l.code) as string[];
export const htmlLang = (l: string) => LANGS.find((x) => x.code === l)?.html ?? "en";
export const ENTRY_KEY = "ayam_entry";

/** One row in the country picker: a priced country shown in one language. */
export type Entry = { id: string; country: string; lang: Lang; label: string; langName: string };
const E = (country: string, lang: Lang, label: string, langName: string): Entry => ({ id: `${country}-${lang}`, country, lang, label, langName });

export const ENTRIES: Entry[] = [
  E("AR", "es419", "Argentina", "Español"),
  E("AU", "en", "Australia", "English"),
  E("BE", "nl", "België", "Nederlands"),
  E("BE", "fr", "Belgique", "Français"),
  E("BR", "ptbr", "Brasil", "Português"),
  E("CA", "en", "Canada", "English"),
  E("CA", "fr", "Canada", "Français"),
  E("CL", "es419", "Chile", "Español"),
  E("CO", "es419", "Colombia", "Español"),
  E("DK", "da", "Danmark", "Dansk"),
  E("DE", "de", "Deutschland", "Deutsch"),
  E("ES", "es", "España", "Español"),
  E("US", "es419", "Estados Unidos", "Español"),
  E("FR", "fr", "France", "Français"),
  E("HK", "en", "Hong Kong", "English"),
  E("IE", "en", "Ireland", "English"),
  E("IS", "en", "Iceland", "English"),
  E("IL", "en", "Israel", "English"),
  E("IT", "it", "Italia", "Italiano"),
  E("LU", "fr", "Luxembourg", "Français"),
  E("LU", "de", "Luxemburg", "Deutsch"),
  E("LU", "en", "Luxembourg", "English"),
  E("MY", "en", "Malaysia", "English"),
  E("MX", "es419", "México", "Español"),
  E("NL", "nl", "Nederland", "Nederlands"),
  E("NZ", "en", "New Zealand", "English"),
  E("NO", "nb", "Norge", "Norsk bokmål"),
  E("AT", "de", "Österreich", "Deutsch"),
  E("PE", "es419", "Perú", "Español"),
  E("PL", "pl", "Polska", "Polski"),
  E("PT", "pt", "Portugal", "Português"),
  E("SA", "en", "Saudi Arabia", "English"),
  E("CH", "de", "Schweiz", "Deutsch"),
  E("SG", "en", "Singapore", "English"),
  E("CH", "fr", "Suisse", "Français"),
  E("FI", "fi", "Suomi", "Suomi"),
  E("SE", "sv", "Sverige", "Svenska"),
  E("CH", "it", "Svizzera", "Italiano"),
  E("TR", "tr", "Türkiye", "Türkçe"),
  E("AE", "en", "United Arab Emirates", "English"),
  E("GB", "en", "United Kingdom", "English"),
  E("US", "en", "United States", "English"),
  E("AE", "ar", "الإمارات العربية المتحدة", "العربية"),
  E("SA", "ar", "المملكة العربية السعودية", "العربية"),
  E("CN", "zh", "中国", "简体中文"),
  E("SG", "zh", "新加坡", "简体中文"),
  E("HK", "zht", "香港", "繁體中文"),
  E("TW", "zht", "台灣", "繁體中文"),
  E("JP", "ja", "日本", "日本語"),
  E("KR", "ko", "대한민국", "한국어"),
];
export const DEFAULT_ENTRY = "US-en";
export const findEntry = (id: string | null | undefined) => ENTRIES.find((e) => e.id === id);

/** Map a browser language tag to a site language, given the country (for es/pt/zh variants). */
export function tagToLang(tag: string, country = ""): Lang | null {
  const t = tag.trim().toLowerCase();
  const [base, region = ""] = t.split(/[-_]/);
  if (base === "es") return region === "es" || country === "ES" ? "es" : "es419";
  if (base === "pt") return region === "br" || country === "BR" ? "ptbr" : "pt";
  if (base === "zh") return /hant|tw|hk|mo/.test(t) || ["TW", "HK"].includes(country) ? "zht" : "zh";
  if (base === "no" || base === "nn" || base === "nb") return "nb";
  return SUPPORTED.includes(base) ? (base as Lang) : null;
}

function parseAccept(h: string | null | undefined): string[] {
  return (h || "")
    .split(",")
    .map((p) => { const [t, q] = p.trim().split(";q="); return { t, q: q ? Number(q) : 1 }; })
    .filter((x) => x.t && x.t !== "*")
    .sort((a, b) => b.q - a.q)
    .map((x) => x.t);
}

/**
 * Pick the picker entry from the visitor's country (geo header) and browser languages.
 * The country decides prices; the browser language picks among that country's languages.
 * Countries not in the list get United States English.
 */
export function detectEntry(country: string | null | undefined, acceptLanguage: string | readonly string[] | null | undefined): Entry {
  const c = (country || "").toUpperCase() === "UK" ? "GB" : (country || "").toUpperCase();
  const tags = typeof acceptLanguage === "string" || acceptLanguage == null ? parseAccept(acceptLanguage as string) : [...acceptLanguage];
  const options = ENTRIES.filter((e) => e.country === c);
  if (!options.length) return findEntry(DEFAULT_ENTRY)!;
  // No browser-language match: prefer that country's English entry if it has one.
  const fallback = options.find((e) => e.lang === "en") ?? options[0];
  for (const t of tags) {
    const l = tagToLang(t, c);
    const hit = options.find((e) => e.lang === l);
    if (hit) return hit;
  }
  return fallback;
}

export const RTL = new Set<string>(["ar"]);
/** Extra web fonts, loaded only when that language is shown. */
export const LANG_FONTS: Record<string, string> = {
  ar: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap",
  zh: "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC:wght@400;600&display=swap",
  zht: "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600&family=Noto+Serif+TC:wght@400;600&display=swap",
  ja: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600&family=Noto+Serif+JP:wght@400;600&display=swap",
  ko: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600&family=Noto+Serif+KR:wght@400;600&display=swap",
};
