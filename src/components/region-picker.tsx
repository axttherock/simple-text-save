import { useEffect, useRef, useState } from "react";
import { ENTRIES, type Entry } from "@/lib/i18n/langs";
import { getEntry, onEntry, setEntry } from "@/lib/i18n/runtime";
import { findCountry } from "@/lib/country-pricing";

export const OPEN_REGION_EVENT = "ayam:open-region";
const SHORT: Record<string, string> = { en: "EN", fr: "FR", de: "DE", es: "ES", es419: "ES", it: "IT", nl: "NL", pt: "PT", ptbr: "PT", sv: "SV", nb: "NO", da: "DA", fi: "FI", pl: "PL", tr: "TR", ar: "AR", zh: "中文", zht: "中文", ja: "日本語", ko: "한국어" };

/** Left-side trigger plus a full-screen "Choose your country/region" overlay. Picking an entry sets prices and language. */
export function RegionPicker() {
  const [entry, setE] = useState<Entry>(() => getEntry());
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => { setE(getEntry()); return onEntry(setE); }, []);
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_REGION_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_REGION_EVENT, onOpen);
  }, []);
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("a-locked");
    panel.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus({ preventScroll: false });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.classList.remove("a-locked");
      trigger.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const flag = findCountry(entry.country)?.flag ?? "🌐";
  return (
    <>
      <button ref={trigger} type="button" className="a-region" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} data-no-i18n>
        <span aria-hidden="true">{flag}</span>
        <span className="a-region-code">{entry.country}</span>
        <span className="a-region-lang">{SHORT[entry.lang] ?? "EN"}</span>
        <span className="a-sr"><span data-no-i18n>{entry.label} – {entry.langName}.</span> <span>Choose your country/region</span></span>
      </button>
      {open && (
        <div className="a-rp" role="dialog" aria-modal="true" aria-labelledby="rp-title" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="a-rp-panel" ref={panel}>
            <div className="a-rp-head">
              <h2 id="rp-title">Choose your country/region</h2>
              <button type="button" className="a-rp-x" aria-label="Close" onClick={() => setOpen(false)}>
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.6" /></svg>
              </button>
            </div>
            <ul className="a-rp-list" data-no-i18n>
              {ENTRIES.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    lang={e.lang === "zht" ? "zh-Hant" : e.lang === "zh" ? "zh-Hans" : e.lang.slice(0, 2)}
                    dir={e.lang === "ar" ? "rtl" : undefined}
                    aria-current={e.id === entry.id ? "true" : undefined}
                    className={e.id === entry.id ? "is-on" : ""}
                    onClick={() => { void setEntry(e.id); setOpen(false); }}
                  >
                    <b>{e.label}</b> - {e.langName}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
