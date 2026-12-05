import type { NextRequest } from "next/server";

interface SlidingWindowEntry {
  timestamps: number[];
}

const store = new Map<string, SlidingWindowEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

/**
 * In-memory sliding-window rate limiter keyed by client IP and route scope.
 */
export function checkRateLimit(
  request: NextRequest,
  scope: string,
  maxRequests = 30,
  windowMs = 60_000
): RateLimitResult {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    store.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, oldest + windowMs - now),
    };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 5000) {
    for (const [entryKey, val] of store.entries()) {
      if (val.timestamps.every((ts) => ts <= windowStart)) {
        store.delete(entryKey);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.timestamps.length),
    resetMs: windowMs,
  };
}
