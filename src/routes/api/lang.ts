import { createFileRoute } from "@tanstack/react-router";
import { detectEntry } from "@/lib/i18n/langs";

/** GET /api/lang → { entry, country, lang } from x-vercel-ip-country (country) and Accept-Language (which of its languages). */
export const Route = createFileRoute("/api/lang")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const country = (request.headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2);
        const e = detectEntry(country, request.headers.get("accept-language"));
        return new Response(JSON.stringify({ entry: e.id, country, priceCountry: e.country, lang: e.lang }), {
          headers: { "content-type": "application/json", "cache-control": "private, no-store", vary: "accept-language" },
        });
      },
    },
  },
});
