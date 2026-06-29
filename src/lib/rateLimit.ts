/**
 * Tiny in-memory, per-IP sliding-window rate limiter.
 *
 * Good enough to protect a personal site's API budget from casual abuse.
 * For a multi-instance / serverless deployment, swap this for a shared store
 * (e.g. Upstash Redis) — the interface is intentionally small.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;

function limitPerMinute(): number {
  const raw = Number(process.env.RATE_LIMIT_PER_MINUTE);
  return Number.isFinite(raw) && raw > 0 ? raw : 15;
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const limit = limitPerMinute();
  const existing = buckets.get(ip);

  if (!existing || now >= existing.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

/** Periodically drop expired buckets so the map doesn't grow unbounded. */
function sweep(): void {
  const now = Date.now();
  for (const [ip, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(ip);
  }
}

// Only set up the sweeper in a long-lived runtime, and don't keep the process alive for it.
const timer = setInterval(sweep, WINDOW_MS);
if (typeof timer.unref === "function") timer.unref();
