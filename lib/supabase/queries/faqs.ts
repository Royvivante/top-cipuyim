import { getSupabase } from "./helpers";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/** Returns all FAQs sorted by sort_order */
export async function getFaqs(): Promise<FaqItem[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getFaqs error:", error);
    return [];
  }

  return data as FaqItem[];
}
