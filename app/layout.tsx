import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@/styles/theme.css";
import "./globals.css";
import "@/components/hero/splash.css";
import "@/components/shared/phase7-tools.css";

export const metadata: Metadata = {
  title: "AYAM Strategies",
  description:
    "AI intelligence and data analysis. Ayi calculates. Ayo talks it through. A person signs what you see.",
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
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Work+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap"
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
