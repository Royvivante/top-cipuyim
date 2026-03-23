"use client";

import Link from "next/link";
import NextImage from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ClipboardList,
  Home,
  Settings,
  Star,
  MessageSquare,
  HelpCircle,
  FileText,
  Navigation,
  Image as ImageIcon,
  PanelTop,
  LogOut,
  Tag,
  Users,
  FolderArchive,
  Activity,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const NAV_SECTIONS = [
  {
    label: "ראשי",
    items: [
      { label: "דשבורד", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    label: "קטלוג",
    items: [
      { label: "מוצרים", href: "/admin/products", icon: Package },
      { label: "קטגוריות", href: "/admin/categories", icon: FolderOpen },
      { label: "הזמנות", href: "/admin/orders", icon: ClipboardList },
      { label: "קופונים", href: "/admin/coupons", icon: Tag },
      { label: "לקוחות", href: "/admin/customers", icon: Users },
    ],
  },
  {
    label: "תוכן",
    items: [
      { label: "עמוד הבית", href: "/admin/homepage", icon: Home },
      { label: "דפים סטטיים", href: "/admin/pages", icon: FileText },
      { label: "ניווט", href: "/admin/navigation", icon: Navigation },
      { label: "גלריה", href: "/admin/gallery", icon: ImageIcon },
      { label: "עמוד הגלריה", href: "/admin/gallery-page", icon: PanelTop },
      { label: "ספריית מדיה", href: "/admin/media", icon: FolderArchive },
      { label: "עיצוב", href: "/admin/design", icon: Palette },
    ],
  },
  {
    label: "קהילה",
    items: [
      { label: "המלצות", href: "/admin/testimonials", icon: Star },
      { label: "ביקורות", href: "/admin/reviews", icon: MessageSquare },
      { label: "שאלות נפוצות", href: "/admin/faqs", icon: HelpCircle },
    ],
  },
  {
    label: "מערכת",
    items: [
      { label: "הגדרות", href: "/admin/settings", icon: Settings },
      { label: "יומן פעילות", href: "/admin/activity", icon: Activity },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  return (
    <aside className="hidden md:flex md:w-64 flex-col border-l border-white/10 bg-[#111111]">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 h-16 border-b border-white/10 shrink-0">
        <Link href="/admin" className="flex items-center gap-2">
          <NextImage
            src="/logo.png"
            alt="TOP ציפויים"
            width={100}
            height={36}
            className="h-7 w-auto"
          />
          <span className="text-xs text-brand-orange font-semibold">ניהול</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/40">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150",
                        active
                          ? "bg-brand-orange/10 text-brand-orange"
                          : "text-white/60 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <item.icon className="w-4.5 h-4.5 shrink-0" strokeWidth={1.8} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-150"
        >
          <LogOut className="w-4.5 h-4.5" strokeWidth={1.8} />
          התנתק
        </button>
      </div>
    </aside>
  );
}
