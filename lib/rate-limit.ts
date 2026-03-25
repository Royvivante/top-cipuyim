/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Each cold start resets the window — acceptable for basic abuse
 * prevention. For distributed rate limiting, swap in Redis/Upstash.
 */

interface RateLimitConfig {
  /** Maximum requests allowed within the window */
  maxRequests: number;
  /** Window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export class RateLimit {
  private hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(config: RateLimitConfig) {
    this.maxRequests = config.maxRequests;
    this.windowMs = config.windowMs;
  }

  check(key: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Get or create timestamp array for this key
    let timestamps = this.hits.get(key);
    if (!timestamps) {
      timestamps = [];
      this.hits.set(key, timestamps);
    }

    // Remove timestamps outside the window
    const validIndex = timestamps.findIndex((t) => t > windowStart);
    if (validIndex > 0) {
      timestamps.splice(0, validIndex);
    } else if (validIndex === -1) {
      timestamps.length = 0;
    }

    const remaining = this.maxRequests - timestamps.length;

    if (remaining <= 0) {
      // Calculate when the oldest request in the window expires
      const retryAfterMs = timestamps[0] + this.windowMs - now;
      return { allowed: false, remaining: 0, retryAfterMs };
    }

    // Record this request
    timestamps.push(now);
    return { allowed: true, remaining: remaining - 1, retryAfterMs: 0 };
  }

  /** Periodically prune keys with no recent hits to prevent memory leak */
  prune(): void {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    for (const [key, timestamps] of this.hits) {
      if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= windowStart) {
        this.hits.delete(key);
      }
    }
  }
}

// ── Pre-configured limiters ──

/** AI route: 10 requests per minute per user */
export const aiRateLimit = new RateLimit({
  maxRequests: 10,
  windowMs: 60_000,
});

/** Webhook route: 60 requests per minute per IP */
export const webhookRateLimit = new RateLimit({
  maxRequests: 60,
  windowMs: 60_000,
});

/** Login: 5 attempts per minute per IP (brute force protection) */
export const loginRateLimit = new RateLimit({
  maxRequests: 5,
  windowMs: 60_000,
});

/** Checkout / order creation: 10 per minute per IP */
export const checkoutRateLimit = new RateLimit({
  maxRequests: 10,
  windowMs: 60_000,
});

/** Coupon validation: 10 per minute per IP */
export const couponRateLimit = new RateLimit({
  maxRequests: 10,
  windowMs: 60_000,
});

/** Public search: 30 per minute per IP */
export const searchRateLimit = new RateLimit({
  maxRequests: 30,
  windowMs: 60_000,
});
