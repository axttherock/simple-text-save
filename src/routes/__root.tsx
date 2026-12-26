import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";
import { useEffect } from "react";
import { loadAnalytics } from "@/lib/analytics";
import { LANGS } from "@/lib/i18n/langs";

import { Link } from "@tanstack/react-router";
import { SITE } from "@/lib/site";
import { useRevealSections, useSmoothDetails, useSpotlight } from "@/lib/motion";
import { useI18nStart } from "@/lib/i18n/use";
import { SiteFooter, SubpageNav } from "@/components/subpage-nav";

function NotFoundPage() {
  useI18nStart();
  return (
    <div className="ob-root">
      <SubpageNav />
      <main className="ob-method sp-main sp-404">
        <p className="ob-kicker">404</p>
        <h1 className="sp-h1">Page not found.</h1>
        <p className="ob-lead sp-lead">This page does not exist or has moved. These will get you back on track:</p>
        <div className="sp-cta-row">
          <Link className="ob-cta" to="/">Back to AYAM Strategies</Link>
          <Link className="ob-cta-ghost" to="/break-even">Free break-even calculator</Link>
          <Link className="ob-cta-ghost" to="/decisions">Decision guides</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}


// Runs before paint: hide text briefly only when a non-English language is likely, so visitors never see English flash.
const LANG_BOOT = `(function(){try{var h=document.documentElement,l=null,e=localStorage.getItem("ayam_entry");if(e&&e.indexOf("-")>0)l=e.split("-")[1];else{var q=new URLSearchParams(location.search);if(q.get("lang")||q.get("country"))l="x";else{var a=(navigator.languages||[navigator.language])[0]||"";if(!/^en/i.test(a))l="x"}}if(l&&l!=="en"){if(l==="ar")h.dir="rtl";h.classList.add("i18n-wait");setTimeout(function(){h.classList.remove("i18n-wait")},1800)}}catch(e){}})();`;

function AnalyticsLoader() {
  useEffect(() => {
    loadAnalytics();
  }, []);
  useSpotlight();
  useSmoothDetails();
  useRevealSections();
  return null;
}

const APP_NAME = "AYAM Strategies";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AYAM Strategies · Business advice for small business owners" },
      { name: "google-site-verification", content: "O8_rJahcFxkr-dfEem5-7qaapq8W964CtW6yd4VoYFM" },
      { name: "msvalidate.01", content: "3ADF0C3FD2299B36AB8E50033EA7B2F7" },
      {
        name: "description",
        content:
          "Business advice for small business owners. Your second brain before you commit to a lease, a loan, a key hire, or an expansion. Fixed fee, written go, wait, or stop.",
      },
      { name: "theme-color", content: "#FFFFFF" },
      { name: "color-scheme", content: "light" },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:type", content: "website" },
      { property: "og:title", content: APP_NAME },
      {
        property: "og:description",
        content:
          "Business advice for small business owners. Clear go, wait, or stop advice before you spend, with every number labeled.",
      },
      { property: "og:image", content: "https://ayam-strategies.vercel.app/og.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: APP_NAME },
      { name: "twitter:description", content: "Business advice for small business owners. Clear advice before you spend." },
      { name: "twitter:image", content: "https://ayam-strategies.vercel.app/og.jpg" },
    ],
    links: [
      ...LANGS.map((l) => ({ rel: "alternate", hrefLang: l.html, href: `${SITE}/?lang=${l.html}` })),
      { rel: "alternate", hrefLang: "x-default", href: `${SITE}/` },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        // Logo lockup only ("AYAM / STRATEGIES" and the tagline "Your second brain"): unchanged lettering, subset to its letters.
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,400&family=IBM+Plex+Mono:wght@500&text=AYMSTREGIayourscndbitg%20&display=swap",
      },
      {
        // Text faces: Newsreader (optical sizes 6 to 72) for headings and reading, Source Sans 3 for interface and numbers.
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&family=Source+Sans+3:ital,wght@0,400..700;1,400..700&display=swap",
      },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  notFoundComponent: NotFoundPage,
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT }} />
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "",
          }}
        />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Analytics />
        <AnalyticsLoader />
        <Scripts />
      </body>
    </html>
  ),
});
