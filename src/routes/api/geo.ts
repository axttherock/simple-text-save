import { createFileRoute } from "@tanstack/react-router";

/** GET /api/geo → { country: "US" } from Vercel's x-vercel-ip-country header (empty when unknown). */
export const Route = createFileRoute("/api/geo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const country = (request.headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2);
        return new Response(JSON.stringify({ country }), {
          headers: { "content-type": "application/json", "cache-control": "private, no-store" },
        });
      },
    },
  },
});
