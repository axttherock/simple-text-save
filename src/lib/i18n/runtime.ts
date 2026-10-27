import { DEFAULT_ENTRY, ENTRIES, ENTRY_KEY, LANG_FONTS, RTL, detectEntry, findEntry, htmlLang, tagToLang, type Entry, type Lang } from "./langs";

type Dict = Record<string, string>;
const loaders = import.meta.glob<{ default: Dict }>("./dict/*.json");
const META: Record<string, { title: string; description: string }> = {};
const ATTRS = ["placeholder", "aria-label", "alt", "title"];
const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "NOSCRIPT", "TEXTAREA"]);

let dict: Dict = {};
let current: Lang = "en";
const origText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
const wroteText = new WeakMap<Text, string>();
const wroteAttr = new WeakMap<Element, Record<string, string>>();
let observer: MutationObserver | null = null;

function tr(s: string): string | null {
  const key = s.trim();
  if (!key) return null;
  const hit = dict[key];
  if (hit === undefined) return null;
  const lead = s.match(/^\s*/)![0];
  const trail = s.match(/\s*$/)![0];
  return lead + hit + trail;
}

function doText(n: Text) {
  const p = n.parentElement;
  if (!p || SKIP.has(p.tagName) || p.closest("[data-no-i18n]")) return;
  const known = origText.get(n);
  const value = n.nodeValue ?? "";
  // React may have written new English text since we last translated it.
  const src = known !== undefined && (value === known || value === wroteText.get(n)) ? known : value;
  origText.set(n, src);
  const next = current === "en" ? src : tr(src) ?? src;
  wroteText.set(n, next);
  if (n.nodeValue !== next) n.nodeValue = next;
}

function doEl(el: Element) {
  if (el.closest("[data-no-i18n]")) return;
  let o = origAttr.get(el);
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v == null) continue;
    if (!o) { o = {}; origAttr.set(el, o); }
    let w = wroteAttr.get(el);
    if (!w) { w = {}; wroteAttr.set(el, w); }
    if (o[a] === undefined || (v !== o[a] && v !== w[a])) o[a] = v;
    const next = current === "en" ? o[a] : tr(o[a]) ?? o[a];
    w[a] = next;
    if (v !== next) el.setAttribute(a, next);
  }
}

function walk(root: Node) {
  if (root.nodeType === 3) return doText(root as Text);
  if (root.nodeType !== 1) return;
  doEl(root as Element);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null;
  while ((n = w.nextNode())) n.nodeType === 3 ? doText(n as Text) : doEl(n as Element);
}

// The dictionaries only carry the home page's title/description; other routes keep their own.
const onHome = () => location.pathname === "/";

function applyMeta() {
  const m = META[current];
  if (!m || !onHome()) return;
  document.title = m.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", m.description);
}

function observe() {
  if (observer) return;
  observer = new MutationObserver((records) => {
    observer!.disconnect();
    for (const r of records) {
      if (r.type === "characterData") doText(r.target as Text);
      else if (r.type === "attributes") doEl(r.target as Element);
      else r.addedNodes.forEach(walk);
    }
    start();
  });
  const start = () => observer!.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  start();
}

async function applyLang(lang: Lang) {
  if (lang !== "en") {
    const load = loaders[`./dict/${lang}.json`];
    if (!load) lang = "en";
    else {
      const mod = await load();
      dict = mod.default;
      if (dict.__title) META[lang] = { title: dict.__title, description: dict.__description };
    }
  } else dict = {};
  current = lang;
  const html = document.documentElement;
  html.lang = htmlLang(lang);
  html.dir = RTL.has(lang) ? "rtl" : "ltr";
  const font = LANG_FONTS[lang];
  if (font && !document.querySelector(`link[data-font="${lang}"]`)) {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = font; l.dataset.font = lang;
    document.head.appendChild(l);
  }
  observer?.disconnect(); observer = null;
  walk(document.body);
  if (lang === "en" && onHome()) document.title = "AYAM Strategies · Business advice for small business owners";
  applyMeta();
  observe();
  html.classList.remove("i18n-wait");
  langListeners.forEach((f) => f(lang));
}

let entry: Entry = findEntry(DEFAULT_ENTRY)!;
const listeners = new Set<(e: Entry) => void>();
export function getEntry() { return entry; }
export function getLang() { return current; }
export function onEntry(f: (e: Entry) => void) { listeners.add(f); return () => { listeners.delete(f); }; }

const langListeners = new Set<(l: Lang) => void>();
/** Called once a language's dictionary has loaded and the page has been translated. */
export function onLang(f: (l: Lang) => void) { langListeners.add(f); return () => { langListeners.delete(f); }; }

/** Translate a sentence with {placeholders}, for text the page walker cannot match because it contains live numbers.
 *  Render the result inside [data-no-i18n] so the walker leaves it alone. */
export function t(en: string, vars: Record<string, string | number> = {}): string {
  const s = current === "en" ? en : dict[en] ?? en;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Choose a picker entry: sets prices (country) and language together. */
export async function setEntry(id: string, remember = true) {
  const e = findEntry(id) ?? findEntry(DEFAULT_ENTRY)!;
  entry = e;
  if (remember) { try { localStorage.setItem(ENTRY_KEY, e.id); } catch { /* ignore */ } }
  listeners.forEach((f) => f(e));
  await applyLang(e.lang);
}

let started = false;
/** First load: ?country/?lang link, saved choice, else the server's guess from the geo header and Accept-Language. */
export async function initLocale() {
  if (started) return;
  started = true;
  const q = new URLSearchParams(location.search);
  const qc = (q.get("country") || "").toUpperCase();
  const ql = q.get("lang");
  if (qc || ql) {
    const lang = ql ? tagToLang(ql, qc) : null;
    const byCountry = qc ? detectEntry(qc, lang ? [ql!] : navigator.languages ?? []) : null;
    const byLang = !qc && lang ? ENTRIES.find((e) => e.lang === lang) : null;
    const e = byCountry ?? byLang;
    if (e) return setEntry(e.id, true);
  }
  let saved: string | null = null;
  try { saved = localStorage.getItem(ENTRY_KEY); } catch { /* ignore */ }
  if (findEntry(saved)) return setEntry(saved!, false);
  try {
    const r = await fetch("/api/lang");
    const d = (await r.json()) as { country?: string };
    // Re-run detection here with the browser's full language list.
    return setEntry(detectEntry(d.country, navigator.languages ?? [navigator.language]).id, false);
  } catch {
    return setEntry(DEFAULT_ENTRY, false);
  }
}
