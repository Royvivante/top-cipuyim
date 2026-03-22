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
import { getDashboardMetrics } from "@/lib/actions/dashboard";
import { DashboardClient } from "./dashboard-client";

async function getContentStats() {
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
  const [metrics7d, metrics30d, contentStats] = await Promise.all([
    getDashboardMetrics("7d"),
    getDashboardMetrics("30d"),
    getContentStats(),
  ]);

  const contentCards = [
    { label: "מוצרים", value: contentStats.products, icon: "Package", href: "/admin/products" },
    { label: "קטגוריות", value: contentStats.categories, icon: "FolderOpen", href: "/admin/categories" },
    { label: "המלצות", value: contentStats.testimonials, icon: "Star", href: "/admin/testimonials" },
    { label: "ביקורות", value: contentStats.reviews, icon: "MessageSquare", href: "/admin/reviews" },
    { label: "שאלות נפוצות", value: contentStats.faqs, icon: "HelpCircle", href: "/admin/faqs" },
    { label: "דפים", value: contentStats.pages, icon: "FileText", href: "/admin/pages" },
  ];

  return (
    <DashboardClient
      metrics7d={metrics7d}
      metrics30d={metrics30d}
      contentCards={contentCards}
    />
  );
}
