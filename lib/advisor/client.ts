import type { AyoAdvice, AyoChatRequest } from "@/lib/advisor/types";

interface AyoClientOptions {
  fetchImpl?: typeof fetch;
  retryDelayMs?: number;
  timeoutMs?: number;
}

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

class NonRetryableAyoError extends Error {}

function errorMessage(payload: unknown): string | null {
  return payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
    ? payload.error
    : null;
}

function validAdvice(payload: unknown): payload is AyoAdvice {
  return Boolean(
    payload &&
      typeof payload === "object" &&
      "reply" in payload &&
      typeof payload.reply === "string" &&
      "assumptions" in payload &&
      Array.isArray(payload.assumptions),
  );
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** One bounded retry protects chat and both guided tools from transient route/provider failures. */
export async function requestAyoAdvice(
  request: AyoChatRequest,
  options: AyoClientOptions = {},
): Promise<AyoAdvice> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 40_000;
  const retryDelayMs = options.retryDelayMs ?? 700;
  let lastMessage = "Ayo could not complete the analysis.";
  let timedOut = false;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchImpl("/api/ayo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(timeoutMs),
      });
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        // Keep a stable user-facing message when an upstream proxy returns non-JSON.
      }

      if (response.ok) {
        if (!validAdvice(payload)) throw new Error("Ayo returned an incomplete response.");
        return payload;
      }

      lastMessage = errorMessage(payload) ?? lastMessage;
      if (RETRYABLE_STATUS.has(response.status)) {
        if (attempt === 0) {
          await wait(retryDelayMs);
          continue;
        }
        break;
      }
      throw new NonRetryableAyoError(lastMessage);
    } catch (error) {
      if (error instanceof NonRetryableAyoError) throw error;
      const isTimeout =
        error instanceof DOMException &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      timedOut ||= isTimeout;
      if (error instanceof Error && !isTimeout) lastMessage = error.message;
      if (attempt === 0) {
        await wait(retryDelayMs);
        continue;
      }
    }
  }

  if (timedOut) {
    throw new Error(
      "Ayo took too long to respond after two attempts. Your answers are still on this page—please try again.",
    );
  }
  throw new Error(
    `${lastMessage} Ayo tried twice; your answers are still on this page, so you can try again.`,
  );
}
