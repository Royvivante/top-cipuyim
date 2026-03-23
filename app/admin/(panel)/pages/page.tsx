import { getSupabase } from "@/lib/supabase/queries/helpers";
import Link from "next/link";
import { FileText, Plus, Eye, EyeOff } from "lucide-react";

export const metadata = { title: "דפים סטטיים" };

export default async function AdminPagesPage() {
  const supabase = await getSupabase();

  const { data: pages, error } = await supabase
    .from("static_pages")
    .select("id, title, slug, is_published, updated_at")
    .order("updated_at", { ascending: false });

  if (error) console.error("AdminPages error:", error);

  const items = pages ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">דפים סטטיים</h2>
          <p className="text-sm text-white/50">{items.length} דפים</p>
        </div>
        <Link
          href="/admin/pages/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          דף חדש
        </Link>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-12 h-12 text-white/10 mx-auto mb-3" />
            <p className="text-white/40">אין דפים סטטיים עדיין</p>
            <p className="text-white/20 text-sm mt-1">
              צרו דפים כמו &quot;אודות&quot;, &quot;תנאי שימוש&quot; וכו&apos;
            </p>
          </div>
        ) : (
          items.map((page) => (
            <Link
              key={page.id}
              href={`/admin/pages/${page.id}`}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
            >
              <FileText className="w-4 h-4 text-white/30 shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {page.title || "(ללא כותרת)"}
                </h3>
                <p className="text-xs text-white/30 mt-0.5">/{page.slug}</p>
              </div>
              {page.is_published ? (
                <Eye className="w-4 h-4 text-green-400 shrink-0" />
              ) : (
                <EyeOff className="w-4 h-4 text-white/30 shrink-0" />
              )}
              <span className="text-brand-orange text-sm font-medium shrink-0">
                עריכה
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
