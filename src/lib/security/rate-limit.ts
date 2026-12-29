interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  provider: "upstash" | "memory";
}

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;

function pruneMemoryBuckets(now: number): void {
  if (memoryBuckets.size < 500) return;
  for (const [key, bucket] of memoryBuckets.entries()) {
    if (bucket.resetAt <= now) {
      memoryBuckets.delete(key);
    }
  }
}

async function checkUpstashRateLimit(
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const key = `ratelimit:enquiry:${identifier}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, windowSeconds, "NX"],
        ["TTL", key],
      ]),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Array<{ result: number }>;
    const count = Number(json?.[0]?.result ?? 1);
    const ttl = Number(json?.[2]?.result ?? windowSeconds);
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetAt: Date.now() + Math.max(ttl, 1) * 1000,
      provider: "upstash",
    };
  } catch {
    return null;
  }
}

export async function checkEnquiryRateLimit(
  identifier: string,
  limit = MAX_REQUESTS,
  windowMs = WINDOW_MS
): Promise<RateLimitResult> {
  const safeKey = identifier.slice(0, 128) || "unknown";
  const upstash = await checkUpstashRateLimit(safeKey, limit, Math.ceil(windowMs / 1000));
  if (upstash) return upstash;

  const now = Date.now();
  pruneMemoryBuckets(now);

  const existing = memoryBuckets.get(safeKey);
  if (!existing || existing.resetAt <= now) {
    const next = { count: 1, resetAt: now + windowMs };
    memoryBuckets.set(safeKey, next);
    return {
      allowed: true,
      remaining: limit - 1,
      resetAt: next.resetAt,
      provider: "memory",
    };
  }

  existing.count += 1;
  memoryBuckets.set(safeKey, existing);
  return {
    allowed: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    provider: "memory",
  };
}

export function getClientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "local";
  }
  return headers.get("x-real-ip")?.trim() || "local";
}

/** Used by unit tests to clear in-memory buckets deterministically */
export function __resetMemoryRateLimits(): void {
  memoryBuckets.clear();
}
