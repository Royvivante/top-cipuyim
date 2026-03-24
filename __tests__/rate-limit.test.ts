import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { RateLimit } from "@/lib/rate-limit";

describe("RateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows requests under the limit", () => {
    const limiter = new RateLimit({ maxRequests: 3, windowMs: 60_000 });

    const r1 = limiter.check("user-1");
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = limiter.check("user-1");
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = limiter.check("user-1");
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);
  });

  it("blocks requests over the limit", () => {
    const limiter = new RateLimit({ maxRequests: 2, windowMs: 60_000 });

    limiter.check("user-1");
    limiter.check("user-1");

    const r3 = limiter.check("user-1");
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
    expect(r3.retryAfterMs).toBeGreaterThan(0);
  });

  it("tracks different keys independently", () => {
    const limiter = new RateLimit({ maxRequests: 1, windowMs: 60_000 });

    const r1 = limiter.check("user-1");
    expect(r1.allowed).toBe(true);

    const r2 = limiter.check("user-2");
    expect(r2.allowed).toBe(true);

    // user-1 is now blocked
    const r3 = limiter.check("user-1");
    expect(r3.allowed).toBe(false);
  });

  it("resets after the window expires", () => {
    const limiter = new RateLimit({ maxRequests: 1, windowMs: 10_000 });

    const r1 = limiter.check("user-1");
    expect(r1.allowed).toBe(true);

    const r2 = limiter.check("user-1");
    expect(r2.allowed).toBe(false);

    // Advance time past the window
    vi.advanceTimersByTime(10_001);

    const r3 = limiter.check("user-1");
    expect(r3.allowed).toBe(true);
  });

  it("provides correct retryAfterMs", () => {
    const limiter = new RateLimit({ maxRequests: 1, windowMs: 30_000 });

    limiter.check("user-1");

    // Advance 10 seconds
    vi.advanceTimersByTime(10_000);

    const r2 = limiter.check("user-1");
    expect(r2.allowed).toBe(false);
    // First request was at t=0, window is 30s, now at t=10s → retry after ~20s
    expect(r2.retryAfterMs).toBeGreaterThanOrEqual(19_000);
    expect(r2.retryAfterMs).toBeLessThanOrEqual(20_001);
  });

  it("prune removes stale keys", () => {
    const limiter = new RateLimit({ maxRequests: 5, windowMs: 10_000 });

    limiter.check("user-1");
    limiter.check("user-2");

    vi.advanceTimersByTime(10_001);

    limiter.prune();

    // After pruning, both users should be able to make requests again
    const r1 = limiter.check("user-1");
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(4); // full quota restored
  });
});
