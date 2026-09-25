import { isAyiCalculatorSlug } from "@/lib/ayi/catalog";

const ALLOWED_EVENTS = new Set([
  "calculator_opened",
  "calculator_started",
  "calculator_completed",
  "explanation_expanded",
  "advisory_cta_clicked",
  "exited_before_start",
  "exited_before_complete",
  "exited_after_complete",
]);

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 512) return Response.json({ error: "Event is too large." }, { status: 413 });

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
    Object.keys(payload).length !== 2 ||
    !Object.keys(payload).every((key) => key === "event" || key === "calculator") ||
    !("event" in payload) ||
    !("calculator" in payload) ||
    typeof payload.event !== "string" ||
    typeof payload.calculator !== "string" ||
    !ALLOWED_EVENTS.has(payload.event) ||
    !isAyiCalculatorSlug(payload.calculator)
  ) {
    return Response.json({ error: "Unknown event." }, { status: 400 });
  }

  // Deliberately log only an allowlisted event name and calculator slug—never inputs or identifiers.
  console.info(
    JSON.stringify({
      type: "ayi_usage",
      event: payload.event,
      calculator: payload.calculator,
    }),
  );

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
