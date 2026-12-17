"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { verifyAdmin, logAction } from "./helpers";

type SimpleResult = { success: boolean; error?: string };

const idSchema = z.string().uuid();

/** Product pages show approved reviews + rating, so refresh the catalog too. */
async function revalidateReviews(
  supabase: NonNullable<Awaited<ReturnType<typeof verifyAdmin>>["supabase"]>,
  reviewId: string
) {
  revalidatePath("/admin/reviews");
  revalidatePath("/products");

  const { data } = await supabase
    .from("reviews")
    .select("products(slug)")
    .eq("id", reviewId)
    .maybeSingle();

  const slug = (data?.products as { slug?: string } | null)?.slug;
  if (slug) revalidatePath(`/products/${slug}`);
}

// ── Toggle Approval ──

export async function toggleReviewApproval(
  id: string,
  isApproved: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };
  if (!idSchema.safeParse(id).success) {
    return { success: false, error: "מזהה ביקורת לא תקין" };
  }

  const { error } = await supabase
    .from("reviews")
    .update({ is_approved: isApproved })
    .eq("id", id);

  if (error) {
    console.error("toggleReviewApproval error:", error);
    return { success: false, error: "שגיאה בעדכון אישור הביקורת" };
  }

  await logAction(
    supabase,
    userId,
    isApproved ? "approve" : "reject",
    "reviews",
    id
  );
  await revalidateReviews(supabase, id);
  return { success: true };
}

// ── Delete Review ──
// reviews has no soft-delete column, so this is a hard delete.

export async function deleteReview(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };
  if (!idSchema.safeParse(id).success) {
    return { success: false, error: "מזהה ביקורת לא תקין" };
  }

  // Resolve the product page before the row is gone
  await revalidateReviews(supabase, id);

  const { data: deleted, error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", id)
    .select("id, name, product_id, rating");

  if (error) {
    console.error("deleteReview error:", error);
    return { success: false, error: "שגיאה במחיקת הביקורת" };
  }
  if (!deleted || deleted.length === 0) {
    return { success: false, error: "הביקורת לא נמצאה" };
  }

  await logAction(supabase, userId, "delete", "reviews", id, {
    name: deleted[0].name,
    product_id: deleted[0].product_id,
    rating: deleted[0].rating,
  });
  revalidatePath("/admin/reviews");
  return { success: true };
}
