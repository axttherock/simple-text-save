import { createFileRoute } from "@tanstack/react-router";
import { MIN_FILL_MS, normalizeUrl, validate, isFreeMail, type FirstLookInput } from "@/lib/first-look";

/**
 * POST /api/first-look
 * Store of record: the administrator's inbox (FormSubmit → INBOX, same address as the #book form).
 * Optional hook: set LEADS_WEBHOOK_URL (Vercel env var) to also POST each lead as JSON to a store you control
 * (Google Sheets Apps Script, Airtable/Zapier/Make webhook, a CRM). Best effort; never blocks delivery.
 */
const INBOX = "axtsam30@gmail.com";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[<>]/g, "").trim().slice(0, max) : "";

export const Route = createFileRoute("/api/first-look")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw: Record<string, unknown>;
        try {
          raw = (await request.json()) as Record<string, unknown>;
        } catch {
          return json({ ok: false, message: "Invalid request." }, 400);
        }
        // Spam checks: honeypot + minimum time to fill. Pretend success so bots learn nothing.
        if (clean(raw.hp, 200)) return json({ ok: true });
        const startedAt = Number(raw.startedAt);
        const elapsed = Date.now() - startedAt;
        if (!Number.isFinite(startedAt) || startedAt <= 0 || elapsed < MIN_FILL_MS || elapsed > 24 * 60 * 60 * 1000) {
          return json({ ok: false, message: "That was very fast. Please check your details and send again." }, 429);
        }
        const d: FirstLookInput = {
          name: clean(raw.name, 120),
          email: clean(raw.email, 160).toLowerCase(),
          company: clean(raw.company, 160),
          website: clean(raw.website, 200),
          country: clean(raw.country, 80),
          revenue: clean(raw.revenue, 40),
          category: clean(raw.category, 60),
          timeline: clean(raw.timeline, 40),
          challenge: typeof raw.challenge === "string" ? raw.challenge.replace(/[<>]/g, "").trim().slice(0, 2100) : "",
        };
        const errors = validate(d);
        if (Object.keys(errors).length) return json({ ok: false, errors, message: "Please fix the highlighted fields." }, 422);
        const website = normalizeUrl(d.website);
        const lead = { ...d, website, freeMail: isFreeMail(d.email), receivedAt: new Date().toISOString(), source: "first-look" };

        const origin = request.headers.get("origin") || new URL(request.url).origin;
        let delivered = false;
        let activation = false;
        let detail = "";
        try {
          const r = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json", Origin: origin, Referer: `${origin}/first-look` },
            body: JSON.stringify({
              _subject: `New First Look enquiry — ${d.company}`,
              _replyto: d.email,
              _template: "table",
              _captcha: "false",
              Name: d.name,
              Email: d.email + (lead.freeMail ? " (free email address)" : ""),
              Company: d.company,
              Website: website || "Not given",
              Country: d.country,
              "Annual revenue": d.revenue,
              "Decision category": d.category,
              Timeline: d.timeline,
              Challenge: d.challenge,
              "Received (UTC)": lead.receivedAt,
            }),
          });
          const text = await r.text();
          let p: { success?: string | boolean; message?: string } | null = null;
          try { p = JSON.parse(text); } catch { p = null; }
          detail = `formsubmit ${r.status}: ${(p?.message ?? text).replace(/\s+/g, " ").slice(0, 160)}`;
          delivered = r.ok && (p?.success === true || p?.success === "true");
          activation = /activat/i.test(p?.message ?? "");
        } catch (err) {
          delivered = false;
          detail = `formsubmit unreachable: ${String(err).slice(0, 120)}`;
        }

        const hook = process.env.LEADS_WEBHOOK_URL?.trim();
        if (hook) {
          try {
            await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...lead, delivered }) });
          } catch {
            /* best effort */
          }
        }

        if (!delivered) {
          return json(
            {
              ok: false,
              message: activation
                ? "The enquiry inbox is still being set up. Please email axtsam30@gmail.com directly for now."
                : "Your enquiry did not send. Please try again, or email axtsam30@gmail.com directly.",
              detail,
            },
            502,
          );
        }
        return json({ ok: true });
      },
    },
  },
});
