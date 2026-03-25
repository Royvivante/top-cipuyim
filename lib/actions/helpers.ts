"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { RateLimit, RateLimitResult } from "@/lib/rate-limit";

// ── Verify Admin ──
// Returns supabase client + userId for audit logging

type AdminAuth =
  | { supabase: SupabaseClient; userId: string; error: null }
  | { supabase: null; userId: null; error: string };

export async function verifyAdmin(): Promise<AdminAuth> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return { supabase: null, userId: null, error: "אין הרשאות" };
  }

  return { supabase, userId: user.id, error: null };
}

// ── Rate Limit Helper for Server Actions ──

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function checkRateLimit(
  limiter: RateLimit,
  key: string
): Promise<RateLimitResult> {
  return limiter.check(key);
}

// ── Audit Log ──
// Inserts a row into admin_logs. Fire-and-forget (errors logged but don't block).

export async function logAction(
  supabase: SupabaseClient,
  userId: string,
  action: string,
  entity: string,
  entityId?: string | null,
  metadata?: Record<string, unknown>
) {
  const { error } = await supabase.from("admin_logs").insert({
    user_id: userId,
    action,
    entity,
    entity_id: entityId ?? null,
    metadata: metadata ?? {},
  });

  if (error) {
    console.error("logAction error:", error);
  }
}
