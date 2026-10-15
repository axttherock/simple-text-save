/**
 * Analytics config: the ONE place to plug in Google Tag Manager / Google Ads.
 *
 * Leave everything empty and no tag script loads at all.
 * Set them either here or (preferred) as Vercel env vars at build time:
 *   VITE_GTM_ID      e.g. "GTM-XXXXXXX"
 *   VITE_ADS_ID      e.g. "AW-123456789"
 *   VITE_ADS_LABEL   e.g. "AbCdEfGhIjKlMnOp" (the conversion label from Google Ads)
 *
 * The lead conversion fires ONLY on /thank-you, ONLY once, and ONLY after a
 * real successful /api/first-look submission (sessionStorage flag).
 */
const envs = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
export const GTM_ID: string = envs.VITE_GTM_ID ?? "";
export const ADS_ID: string = envs.VITE_ADS_ID ?? "";
export const ADS_LABEL: string = envs.VITE_ADS_LABEL ?? "";

const FLAG = "ayam_first_look_success";
const MAX_AGE_MS = 15 * 60 * 1000;

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; __ayamConversionFired?: boolean };

let loaded = false;
export function loadAnalytics() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const w = window as W;
  if (!GTM_ID && !ADS_ID) return;
  w.dataLayer = w.dataLayer || [];
  if (GTM_ID) {
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(s);
  }
  if (ADS_ID) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ADS_ID)}`;
    document.head.appendChild(s);
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("js", new Date());
    w.gtag("config", ADS_ID);
  }
}

/** Call only after the server confirmed the enquiry was delivered. */
export function markLeadSuccess() {
  try {
    sessionStorage.setItem(FLAG, String(Date.now()));
  } catch {
    /* storage blocked: conversion simply won't fire */
  }
}

/** Call on /thank-you. Fires once per real submission; direct visits and refreshes do nothing. */
export function fireLeadConversionOnce(): boolean {
  if (typeof window === "undefined") return false;
  let stamp: string | null = null;
  try {
    stamp = sessionStorage.getItem(FLAG);
    sessionStorage.removeItem(FLAG);
  } catch {
    return false;
  }
  if (!stamp || Date.now() - Number(stamp) > MAX_AGE_MS) return false;
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: "generate_lead", form: "first_look" });
  if (ADS_ID && ADS_LABEL && typeof w.gtag === "function") {
    w.gtag("event", "conversion", { send_to: `${ADS_ID}/${ADS_LABEL}` });
  }
  w.__ayamConversionFired = true;
  return true;
}
