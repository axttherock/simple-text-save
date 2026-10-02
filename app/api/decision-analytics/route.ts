import { isDecisionLifecycleEvent } from "@/lib/analytics/decision-events";

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 256) return Response.json({ error: "Event is too large." }, { status: 413 });

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid event." }, { status: 400 });
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    Object.keys(payload).length !== 1 ||
    !("event" in payload) ||
    !isDecisionLifecycleEvent(payload.event)
  ) {
    return Response.json({ error: "Unknown event." }, { status: 400 });
  }

  // Deliberately log only the allowlisted lifecycle event—never IDs, dates, counts, or decision text.
  console.info(JSON.stringify({ type: "decision_lifecycle", event: payload.event }));
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
