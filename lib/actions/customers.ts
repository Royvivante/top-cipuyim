"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";

export async function getCustomers(tag?: string) {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return [];

  let query = supabase
    .from("customers")
    .select("*")
    .order("last_order_at", { ascending: false });

  if (tag) {
    query = query.contains("tags", [tag]);
  }

  const { data, error } = await query;

  if (error) {
    console.error("getCustomers error:", error);
    return [];
  }

  return data ?? [];
}

export async function updateCustomerTags(
  customerId: string,
  tags: string[]
): Promise<{ success: boolean; error?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("customers")
    .update({ tags })
    .eq("id", customerId);

  if (error) {
    console.error("updateCustomerTags error:", error);
    return { success: false, error: "שגיאה בעדכון תגיות הלקוח" };
  }

  await logAction(supabase, userId, "update_tags", "customers", customerId, { tags });
  revalidatePath("/admin/customers");
  return { success: true };
}
