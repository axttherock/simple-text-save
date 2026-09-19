import { createHash } from "node:crypto";

const WINDOW_MS = 10 * 60 * 1_000;
const MAX_REQUESTS_PER_WINDOW = 10;
const MAX_TRACKED_CLIENTS = 5_000;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

declare global {
  // Reuse the map across hot reloads and warm serverless invocations. This is a
  // best-effort first layer; a shared store is still needed for strict global limits.
  // eslint-disable-next-line no-var
  var ayoRateLimitBuckets: Map<string, RateLimitBucket> | undefined;
}

const buckets = globalThis.ayoRateLimitBuckets ?? new Map<string, RateLimitBucket>();
globalThis.ayoRateLimitBuckets = buckets;

function clientFingerprint(headers: Headers): string {
  const forwardedFor =
    headers.get("x-vercel-forwarded-for") ??
    headers.get("x-forwarded-for") ??
    headers.get("x-real-ip") ??
    "unknown";
  const address = forwardedFor.split(",")[0]?.trim() || "unknown";

  // Do not retain a raw network address in application memory.
  return createHash("sha256").update(address).digest("hex");
}

function removeExpiredBuckets(now: number): void {
  if (buckets.size < MAX_TRACKED_CLIENTS) return;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }

  // Bound memory even if a large number of new clients arrive within one window.
  while (buckets.size >= MAX_TRACKED_CLIENTS) {
    const oldestKey = buckets.keys().next().value as string | undefined;
    if (!oldestKey) break;
    buckets.delete(oldestKey);
  }
}

export function consumeAyoRequest(headers: Headers, now = Date.now()): RateLimitResult {
  removeExpiredBuckets(now);

  const key = clientFingerprint(headers);
  const existing = buckets.get(key);
  const bucket =
    !existing || existing.resetAt <= now
      ? { count: 0, resetAt: now + WINDOW_MS }
      : existing;

  bucket.count += 1;
  buckets.set(key, bucket);

  const remaining = Math.max(0, MAX_REQUESTS_PER_WINDOW - bucket.count);
  const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1_000));

  return {
    allowed: bucket.count <= MAX_REQUESTS_PER_WINDOW,
    limit: MAX_REQUESTS_PER_WINDOW,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSeconds,
  };
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1_000)),
  };
}
