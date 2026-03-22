import {
  Package,
  FolderOpen,
  Star,
  MessageSquare,
  HelpCircle,
  FileText,
  Eye,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase/queries/helpers";

interface StatCard {
  label: string;
  value: number;
  icon: React.ElementType;
  href: string;
}

async function getDashboardStats() {
  const supabase = await getSupabase();

  const queries = await Promise.allSettled([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("testimonials").select("id", { count: "exact", head: true }),
    supabase.from("reviews").select("id", { count: "exact", head: true }),
    supabase.from("faqs").select("id", { count: "exact", head: true }),
    supabase.from("static_pages").select("id", { count: "exact", head: true }),
  ]);

  function getCount(index: number): number {
    const result = queries[index];
    if (result.status === "fulfilled") {
      return result.value.count ?? 0;
    }
    return 0;
  }

  return {
    products: getCount(0),
    categories: getCount(1),
    testimonials: getCount(2),
    reviews: getCount(3),
    faqs: getCount(4),
    pages: getCount(5),
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const cards: StatCard[] = [
    { label: "מוצרים", value: stats.products, icon: Package, href: "/admin/products" },
    { label: "קטגוריות", value: stats.categories, icon: FolderOpen, href: "/admin/categories" },
    { label: "המלצות", value: stats.testimonials, icon: Star, href: "/admin/testimonials" },
    { label: "ביקורות", value: stats.reviews, icon: MessageSquare, href: "/admin/reviews" },
    { label: "שאלות נפוצות", value: stats.faqs, icon: HelpCircle, href: "/admin/faqs" },
    { label: "דפים", value: stats.pages, icon: FileText, href: "/admin/pages" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-xl font-bold text-white mb-1">ברוכים הבאים לפאנל הניהול</h2>
        <p className="text-sm text-white/50">סקירה כללית של התוכן באתר</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((card) => (
          <a
            key={card.label}
            href={card.href}
            className="group flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-5 hover:border-brand-orange/30 hover:bg-white/[0.07] transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center group-hover:bg-brand-orange/20 transition-colors">
              <card.icon className="w-5 h-5 text-brand-orange" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <p className="text-2xl font-black font-accent text-ltr text-white">
                {card.value}
              </p>
              <p className="text-xs text-white/50 mt-0.5">{card.label}</p>
            </div>
          </a>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-sm font-semibold text-white/40 mb-3">פעולות מהירות</h3>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/products"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <Package className="w-4 h-4" />
            ניהול מוצרים
          </a>
          <a
            href="/admin/homepage"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <Eye className="w-4 h-4" />
            עריכת עמוד הבית
          </a>
          <a
            href="/admin/settings"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <FolderOpen className="w-4 h-4" />
            הגדרות אתר
          </a>
        </div>
      </div>
    </div>
  );
}
