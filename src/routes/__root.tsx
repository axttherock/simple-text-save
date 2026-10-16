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
      { title: "AYAM Strategies · Business advice for small business owners" },
      { name: "google-site-verification", content: "O8_rJahcFxkr-dfEem5-7qaapq8W964CtW6yd4VoYFM" },
      {
        name: "description",
        content:
          "Business advice for small business owners. A second opinion before you commit to a lease, a loan, a key hire, or an expansion. Fixed fee, written go, wait, or stop.",
      },
      { name: "theme-color", content: "#F3EDE2" },
      { name: "color-scheme", content: "light" },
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
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap",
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
