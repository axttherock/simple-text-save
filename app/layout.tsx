import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@/styles/theme.css";
import "./globals.css";
import "@/components/hero/splash.css";
import "@/components/shared/phase7-tools.css";

export const metadata: Metadata = {
  title: "AYAM — Global Business Brain",
  description:
    "Ask a plain business question, get a sourced, evidence-tagged answer. No jargon, no fabrication.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Work+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
