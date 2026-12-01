import { createServerFn } from "@tanstack/react-start";
import { buildBrief, isKind, type DecisionKind } from "@/lib/brief";

const INBOX = "ayam.analytics@gmail.com";

export type InquiryInput = {
  name: string;
  email: string;
  company: string;
  region: string;
  decision: string;
  kind: DecisionKind;
  website: string;
  decisionSize: string;
  revenue: string;
};

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const sendInquiry = createServerFn({ method: "POST" })
  .validator((data: InquiryInput) => {
    const kind = isKind(data?.kind) ? data.kind : null;
    const email = clean(data?.email, 160);
    const decision = clean(data?.decision, 2000);
    if (!kind) throw new Error("Choose the kind of work.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Add a real email so we can reply.");
    if (decision.length < 12) throw new Error("Write the decision in one sentence.");
    const decisionSize = clean(data?.decisionSize, 40);
    const revenue = clean(data?.revenue, 40);
    if (!decisionSize) throw new Error("Choose the size of the decision.");
    if (!revenue) throw new Error("Choose the company's yearly revenue.");
    return {
      name: clean(data?.name, 120),
      email,
      company: clean(data?.company, 160),
      region: clean(data?.region, 120),
      decision,
      kind,
      website: clean(data?.website, 200),
      decisionSize,
      revenue,
    };
  })
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const, relay: null };
    const brief = buildBrief(data);
    // FormSubmit's Cloudflare check blocks server-to-server calls from Vercel, so the server only
    // validates and builds the message; the browser relays it (see relayInquiry below).
    return {
      ok: true as const,
      relay: {
        endpoint: `https://formsubmit.co/ajax/${INBOX}`,
        payload: {
          name: data.name || "Not given",
          email: data.email,
          company: data.company || "Not given",
          region: data.region || "Not given",
          decision_size: data.decisionSize,
          yearly_revenue: data.revenue,
          _replyto: data.email,
          _subject: `AYAM consultation request — ${data.company || data.name || data.email}`,
          _template: "table",
          _captcha: "false",
          message: brief,
        } as Record<string, string>,
      },
    };
  });

/** Browser side: send the server-built message to FormSubmit. Resolves only on a confirmed send. */
export async function relayInquiry(relay: { endpoint: string; payload: Record<string, string> } | null) {
  if (!relay) return;
  let response: Response;
  try {
    response = await fetch(relay.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(relay.payload),
    });
  } catch {
    throw new Error(`The message did not send. Write directly to ${INBOX}.`);
  }
  const payload = (await response.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
  const accepted = payload?.success === true || payload?.success === "true";
  if (!accepted && /activat/i.test(payload?.message ?? "")) {
    throw new Error(
      `The inbox has not been confirmed yet. Open the activation email FormSubmit just sent to ${INBOX}, including spam, and click the link once. After that, briefs arrive.`,
    );
  }
  if (!response.ok || !accepted) throw new Error(`The message did not send. Write directly to ${INBOX}.`);
}
