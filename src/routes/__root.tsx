import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";
import { useEffect } from "react";
import { loadAnalytics } from "@/lib/analytics";

function AnalyticsLoader() {
  useEffect(() => {
    loadAnalytics();
  }, []);
  return null;
}

const APP_NAME = "AYAM Strategies";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "google-site-verification", content: "O8_rJahcFxkr-dfEem5-7qaapq8W964CtW6yd4VoYFM" },
      {
        name: "description",
        content:
          "Know if your next big bet pays — before you make it. Decision Contracts for owner-led businesses. Every number labeled Verified, Estimate, or Unknown.",
      },
      { name: "theme-color", content: "#0B0F19" },
      { property: "og:title", content: APP_NAME },
      {
        property: "og:description",
        content:
          "Decisions you can sign. Models draft, a person signs. One expensive go-or-stop decision, turned into numbers you can check.",
      },
      { property: "og:image", content: "https://ayam-strategies.vercel.app/og.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: APP_NAME },
      { name: "twitter:description", content: "Decisions you can sign. Models draft, a person signs." },
      { name: "twitter:image", content: "https://ayam-strategies.vercel.app/og.jpg" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Source+Sans+3:wght@300;400;600;700&display=swap",
      },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduce){document.documentElement.classList.add('motion');document.documentElement.style.setProperty('--p','0')}}catch(e){}",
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
