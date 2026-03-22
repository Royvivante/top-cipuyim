import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { FaqForm } from "../faq-form";

export const metadata = { title: "עריכת שאלה" };

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const { data: faq, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !faq) {
    if (error) console.error("EditFaq error:", error);
    notFound();
  }

  return (
    <FaqForm
      mode="edit"
      id={faq.id}
      initial={{
        question: faq.question,
        answer: faq.answer,
        sortOrder: faq.sort_order,
        isVisible: faq.is_visible,
      }}
    />
  );
}
