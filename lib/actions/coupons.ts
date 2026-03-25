"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { verifyAdmin, logAction } from "./helpers";
import { calculateDiscount } from "@/lib/utils/order-math";
import { couponRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "./helpers";

type SimpleResult = { success: boolean; error?: string };

interface CouponInput {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount?: number;
  maxUses?: number | null;
  startsAt?: string;
  expiresAt?: string | null;
  isActive?: boolean;
}

// ── Storefront: Validate coupon ──

export async function validateCoupon(
  code: string,
  cartTotal: number
): Promise<
  | { valid: true; discountType: string; discountValue: number; discountAmount: number }
  | { valid: false; error: string }
> {
  // Rate limit coupon validation to prevent brute force
  const ip = await getClientIp();
  const rl = couponRateLimit.check(`coupon:${ip}`);
  if (!rl.allowed) {
    return { valid: false, error: "יותר מדי ניסיונות. נסו שוב בעוד דקה." };
  }

  const supabase = await createClient();

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .ilike("code", code.trim())
    .eq("is_active", true)
    .maybeSingle();

  if (error || !coupon) {
    return { valid: false, error: "קוד קופון לא תקין" };
  }

  const now = new Date();

  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return { valid: false, error: "הקופון עדיין לא פעיל" };
  }

  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return { valid: false, error: "הקופון פג תוקף" };
  }

  if (coupon.max_uses != null && (coupon.used_count ?? 0) >= coupon.max_uses) {
    return { valid: false, error: "הקופון מוצה" };
  }

  if (cartTotal < (coupon.min_order_amount ?? 0)) {
    return {
      valid: false,
      error: `סכום מינימלי להזמנה: ₪${coupon.min_order_amount}`,
    };
  }

  const discountAmount = calculateDiscount(
    coupon.discount_type as "percentage" | "fixed",
    coupon.discount_value,
    cartTotal
  );

  return {
    valid: true,
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    discountAmount,
  };
}

// ── Admin: CRUD ──

export async function getCoupons() {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getCoupons error:", error);
    return [];
  }

  return data ?? [];
}

export async function getCoupon(id: string) {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function createCoupon(input: CouponInput): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase.from("coupons").insert({
    code: input.code.trim().toUpperCase(),
    discount_type: input.discountType,
    discount_value: input.discountValue,
    min_order_amount: input.minOrderAmount ?? 0,
    max_uses: input.maxUses ?? null,
    starts_at: input.startsAt || new Date().toISOString(),
    expires_at: input.expiresAt || null,
    is_active: input.isActive ?? true,
  });

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "קוד קופון כבר קיים" };
    }
    console.error("createCoupon error:", error);
    return { success: false, error: "שגיאה ביצירת הקופון" };
  }

  await logAction(supabase, userId, "create", "coupons", null, { code: input.code });
  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function updateCoupon(
  id: string,
  input: Partial<CouponInput>
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const updateData: Record<string, unknown> = {};
  if (input.code !== undefined) updateData.code = input.code.trim().toUpperCase();
  if (input.discountType !== undefined) updateData.discount_type = input.discountType;
  if (input.discountValue !== undefined) updateData.discount_value = input.discountValue;
  if (input.minOrderAmount !== undefined) updateData.min_order_amount = input.minOrderAmount;
  if (input.maxUses !== undefined) updateData.max_uses = input.maxUses;
  if (input.startsAt !== undefined) updateData.starts_at = input.startsAt;
  if (input.expiresAt !== undefined) updateData.expires_at = input.expiresAt;
  if (input.isActive !== undefined) updateData.is_active = input.isActive;

  const { error } = await supabase
    .from("coupons")
    .update(updateData)
    .eq("id", id);

  if (error) {
    console.error("updateCoupon error:", error);
    return { success: false, error: "שגיאה בעדכון הקופון" };
  }

  await logAction(supabase, userId, "update", "coupons", id, updateData);
  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function deleteCoupon(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase.from("coupons").delete().eq("id", id);

  if (error) {
    console.error("deleteCoupon error:", error);
    return { success: false, error: "שגיאה במחיקת הקופון" };
  }

  await logAction(supabase, userId, "delete", "coupons", id);
  revalidatePath("/admin/coupons");
  return { success: true };
}
