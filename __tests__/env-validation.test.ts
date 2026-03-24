import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// We test the schemas directly since serverEnv()/clientEnv() cache results
// and read from actual process.env which we don't want to pollute.
import { z } from "zod";

// Replicate the schemas from lib/env.ts for isolated testing
const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().optional(),
  CRON_SECRET: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

describe("server env schema", () => {
  it("accepts valid env with all required vars", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key-456",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid env with optional vars", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key-456",
      ANTHROPIC_API_KEY: "sk-ant-123",
      STRIPE_SECRET_KEY: "sk_test_123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing SUPABASE_URL", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key-456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid URL for SUPABASE_URL", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key-456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty string for ANON_KEY", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key-456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing SERVICE_ROLE_KEY", () => {
    const result = serverSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
    });
    expect(result.success).toBe(false);
  });
});

describe("client env schema", () => {
  it("accepts valid client env", () => {
    const result = clientSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing vars", () => {
    expect(clientSchema.safeParse({}).success).toBe(false);
    expect(clientSchema.safeParse({ NEXT_PUBLIC_SUPABASE_URL: "https://x.co" }).success).toBe(false);
  });
});
