// Light / dark / same-as-device switch, shown at the top left of every header.
// The choice is saved in localStorage ("ayam_theme") and applied before paint by THEME_BOOT in __root.tsx.
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n/runtime";
import { useLang } from "@/lib/i18n/use";

type Mode = "light" | "dark" | "system";
const KEY = "ayam_theme";

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
  </svg>
);
const Device = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

function readMode(): Mode {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function applyMode(m: Mode) {
  const h = document.documentElement;
  if (m === "system") h.removeAttribute("data-theme");
  else h.setAttribute("data-theme", m);
  try {
    if (m === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, m);
  } catch { /* ignore */ }
  const dark = m === "dark" || (m === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121011" : "#ffffff");
}

export function ThemeSwitch() {
  useLang();
  const [mode, setMode] = useState<Mode>("system");
  const [open, setOpen] = useState(false);
  const [sysDark, setSysDark] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(readMode());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSysDark(mq.matches);
    const onSys = () => { setSysDark(mq.matches); if (readMode() === "system") applyMode("system"); };
    mq.addEventListener("change", onSys);
    return () => mq.removeEventListener("change", onSys);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const choose = (m: Mode) => { setMode(m); applyMode(m); setOpen(false); };
  const showsDark = mode === "dark" || (mode === "system" && sysDark);
  const options: [Mode, string, typeof Sun][] = [
    ["light", t("Light"), Sun],
    ["dark", t("Dark"), Moon],
    ["system", t("Same as device"), Device],
  ];

  return (
    <div className="t-switch" ref={root} data-no-i18n>
      <button
        type="button"
        className="t-switch-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("Theme")}
        title={t("Theme")}
        onClick={() => setOpen((o) => !o)}
      >
        {showsDark ? <Moon /> : <Sun />}
      </button>
      {open && (
        <div className="t-switch-menu" role="menu" aria-label={t("Theme")}>
          {options.map(([m, label, Icon]) => (
            <button key={m} type="button" role="menuitemradio" aria-checked={mode === m} onClick={() => choose(m)}>
              <Icon />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
