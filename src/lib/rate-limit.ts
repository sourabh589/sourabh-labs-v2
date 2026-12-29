import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasRedis =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);

const redis = hasRedis ? Redis.fromEnv() : null;

const BUCKET_CONFIG = {
  login: { requests: 8, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
  signup: { requests: 5, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
  forgotPassword: { requests: 5, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
  resetPassword: { requests: 8, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
  twoFactor: { requests: 6, windowMs: 10 * 60 * 1000, redisWindow: "10 m" as const },
  contact: { requests: 4, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
  download: { requests: 30, windowMs: 60 * 1000, redisWindow: "1 m" as const },
  vote: { requests: 20, windowMs: 60 * 1000, redisWindow: "1 m" as const },
  museAuth: { requests: 10, windowMs: 15 * 60 * 1000, redisWindow: "15 m" as const },
};

type BucketKey = keyof typeof BUCKET_CONFIG;

const redisLimiters: Partial<Record<BucketKey, Ratelimit>> = {};
if (redis) {
  for (const key of Object.keys(BUCKET_CONFIG) as BucketKey[]) {
    const cfg = BUCKET_CONFIG[key];
    redisLimiters[key] = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(cfg.requests, cfg.redisWindow),
      prefix: `sourabhlabs2:${key}`,
    });
  }
}

// Fail-closed in-memory fallback when Upstash Redis is not configured
const memoryBuckets = new Map<string, number[]>();

function memoryLimit(bucket: BucketKey, identifier: string): { ok: boolean; reset: number } {
  const cfg = BUCKET_CONFIG[bucket];
  const now = Date.now();
  const key = `${bucket}:${identifier}`;
  const timestamps = (memoryBuckets.get(key) || []).filter((t) => now - t < cfg.windowMs);

  if (timestamps.length >= cfg.requests) {
    return { ok: false, reset: timestamps[0] + cfg.windowMs };
  }

  timestamps.push(now);
  memoryBuckets.set(key, timestamps);

  // Prevent unbounded growth on long-running instances
  if (memoryBuckets.size > 5000) {
    for (const [k, v] of memoryBuckets.entries()) {
      if (v.every((t) => now - t >= cfg.windowMs)) {
        memoryBuckets.delete(k);
      }
    }
  }

  return { ok: true, reset: now + cfg.windowMs };
}

export function getClientIp(headers: Headers): string {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "anon";
}

export async function enforceRateLimit(
  bucket: BucketKey,
  identifier: string
): Promise<{ ok: boolean; reset?: number }> {
  const limiter = redisLimiters[bucket];
  if (limiter) {
    try {
      const result = await limiter.limit(identifier);
      return { ok: result.success, reset: result.reset };
    } catch (err) {
      console.error(`[rate-limit] Redis error in ${bucket}, using memory fallback:`, err);
      return memoryLimit(bucket, identifier);
    }
  }
  return memoryLimit(bucket, identifier);
}
