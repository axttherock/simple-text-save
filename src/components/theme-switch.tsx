// Light / dark toggle at the top left of every header: a small window of sky.
// Going dark: the sun sets, the moon rises and the stars come out.
// Going light: the moon sets, the sun rises, turns for two seconds and settles.
// Until someone taps it, the site follows the device. A choice that matches the device is not stored,
// so the site keeps following the device. Applied before paint by THEME_BOOT in __root.tsx.
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n/runtime";
import { useLang } from "@/lib/i18n/use";

const KEY = "ayam_theme";
const deviceDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function isDarkNow(): boolean {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "dark") return true;
    if (v === "light") return false;
  } catch { /* ignore */ }
  return deviceDark();
}

function apply(dark: boolean) {
  const h = document.documentElement;
  const followsDevice = dark === deviceDark();
  try {
    if (followsDevice) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch { /* ignore */ }
  if (followsDevice) h.removeAttribute("data-theme");
  else h.setAttribute("data-theme", dark ? "dark" : "light");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121011" : "#ffffff");
}

export function ThemeSwitch() {
  useLang();
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const sun = useRef<HTMLSpanElement>(null);
  const moon = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setDark(isDarkNow());
    // Let the first paint settle before transitions are switched on, so nothing animates on page load.
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onDevice = () => setDark(isDarkNow());
    mq.addEventListener("change", onDevice);
    return () => { cancelAnimationFrame(r); mq.removeEventListener("change", onDevice); };
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    apply(next);
    // Once it is up, the sun (or the moon) turns for two seconds, then sits down into place.
    const body = next ? moon.current : sun.current;
    if (body) {
      body.getAnimations().forEach((a) => a.cancel());
      body.animate(
        [
          { transform: "rotate(0deg) scale(1)", offset: 0 },
          { transform: "rotate(360deg) scale(1.12)", offset: 0.8 },
          { transform: "rotate(360deg) scale(.92) translateY(1px)", offset: 0.9 },
          { transform: "rotate(360deg) scale(1)", offset: 1 },
        ],
        { duration: 2000, delay: next ? 1000 : 450, easing: "cubic-bezier(.45, .05, .35, 1)" },
      );
    }
  };

  const label = dark ? t("Dark") : t("Light");
  return (
    <div className="t-switch" data-no-i18n>
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label={`${t("Theme")}: ${label}`}
        title={`${t("Theme")}: ${label}`}
        className={`t-sky${dark ? " is-dark" : ""}${ready ? " is-ready" : ""}`}
        onClick={toggle}
      >
        <span className="t-sky-stars" aria-hidden="true">
          <i /><i /><i /><i /><i />
        </span>
        <span className="t-sky-sun" aria-hidden="true">
          <span className="t-sky-sun-in" ref={sun}>
            <svg viewBox="0 0 24 24">
              <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
              </g>
              <circle cx="12" cy="12" r="5.2" fill="currentColor" />
            </svg>
          </span>
        </span>
        <span className="t-sky-moon" aria-hidden="true">
          <span className="t-sky-moon-in" ref={moon}>
            <svg viewBox="0 0 24 24"><path d="M15.5 3.2A9 9 0 1 0 20.8 15 7.2 7.2 0 0 1 15.5 3.2Z" fill="currentColor" /></svg>
          </span>
        </span>
        <span className="t-sky-hill" aria-hidden="true" />
      </button>
    </div>
  );
}
