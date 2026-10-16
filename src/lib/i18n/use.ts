import { useEffect } from "react";
import { initLocale } from "./runtime";

/** Call from each page component: translation starts only after that page has hydrated. */
export function useI18nStart() {
  useEffect(() => {
    void initLocale();
  }, []);
}
