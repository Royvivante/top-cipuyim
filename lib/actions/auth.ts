"use server";

import { createClient } from "@/lib/supabase/server";
import { loginRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "./helpers";

// ── Login Rate Limiting ──
// Called before client-side auth to enforce rate limits server-side

export async function checkLoginRateLimit(): Promise<{
  allowed: boolean;
  retryAfterMs: number;
}> {
  const ip = await getClientIp();
  const result = loginRateLimit.check(`login:${ip}`);
  return { allowed: result.allowed, retryAfterMs: result.retryAfterMs };
}

// ── Password Reset ──
// Uses Supabase built-in password reset with single-use token

export async function requestPasswordReset(
  email: string
): Promise<{ success: boolean; error?: string }> {
  if (!email || !email.trim()) {
    return { success: false, error: "יש להזין כתובת אימייל" };
  }

  // Rate limit password reset requests
  const ip = await getClientIp();
  const rl = loginRateLimit.check(`reset:${ip}`);
  if (!rl.allowed) {
    return { success: false, error: "יותר מדי בקשות. נסו שוב בעוד דקה." };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${siteUrl}/admin/login?reset=true`,
  });

  if (error) {
    console.error("Password reset error:", error);
  }

  // Always return success to prevent email enumeration
  return { success: true };
}
