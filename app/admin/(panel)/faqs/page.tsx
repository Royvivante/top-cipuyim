import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { FaqsListClient } from "./faqs-list-client";

export const metadata = { title: "שאלות נפוצות" };

export default async function AdminFaqsPage() {
  const supabase = await getSupabase();

  const { data: faqs, error } = await supabase
    .from("faqs")
    .select("id, question, answer, sort_order, is_visible, updated_at")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (error) console.error("AdminFaqs error:", error);

  const items = (faqs ?? []).map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sort_order,
    isVisible: f.is_visible,
    updatedAt: f.updated_at,
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת שאלות נפוצות" />}
      <div>
        <h2 className="text-xl font-bold text-white">שאלות נפוצות</h2>
        <p className="text-sm text-white/50">
          {items.length} שאלות — הוסיפו, ערכו, שנו סדר או הסתירו שאלות
        </p>
      </div>
      <FaqsListClient faqs={items} />
    </div>
  );
}
