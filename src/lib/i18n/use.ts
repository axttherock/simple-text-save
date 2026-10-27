import { useEffect, useState } from "react";
import { getLang, initLocale, onLang } from "./runtime";

/** Call from each page component: translation starts only after that page has hydrated. */
export function useI18nStart() {
  useEffect(() => {
    void initLocale();
  }, []);
}

/** Current language, re-rendering once a new dictionary has loaded. Use with t() from ./runtime. */
export function useLang() {
  const [lang, setLang] = useState(getLang);
  useEffect(() => onLang(setLang), []);
  return lang;
}
