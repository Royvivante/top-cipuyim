"use client";

import { useState } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Package,
  FolderOpen,
  Home,
  Settings,
  Star,
  MessageSquare,
  HelpCircle,
  FileText,
  Navigation,
  Image as ImageIcon,
  LogOut,
  ExternalLink,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const MOBILE_NAV = [
  { label: "דשבורד", href: "/admin", icon: LayoutDashboard },
  { label: "מוצרים", href: "/admin/products", icon: Package },
  { label: "קטגוריות", href: "/admin/categories", icon: FolderOpen },
  { label: "עמוד הבית", href: "/admin/homepage", icon: Home },
  { label: "דפים", href: "/admin/pages", icon: FileText },
  { label: "ניווט", href: "/admin/navigation", icon: Navigation },
  { label: "גלריה", href: "/admin/gallery", icon: ImageIcon },
  { label: "המלצות", href: "/admin/testimonials", icon: Star },
  { label: "ביקורות", href: "/admin/reviews", icon: MessageSquare },
  { label: "שאלות נפוצות", href: "/admin/faqs", icon: HelpCircle },
  { label: "הגדרות", href: "/admin/settings", icon: Settings },
  { label: "ספריית מדיה", href: "/admin/media", icon: ImageIcon },
  { label: "עיצוב", href: "/admin/design", icon: Palette },
  { label: "יומן פעילות", href: "/admin/activity", icon: LayoutDashboard },
];

const PAGE_TITLES: Record<string, string> = {
  "/admin": "דשבורד",
  "/admin/products": "מוצרים",
  "/admin/categories": "קטגוריות",
  "/admin/homepage": "עמוד הבית",
  "/admin/pages": "דפים סטטיים",
  "/admin/navigation": "ניווט",
  "/admin/gallery": "גלריה",
  "/admin/testimonials": "המלצות",
  "/admin/reviews": "ביקורות",
  "/admin/faqs": "שאלות נפוצות",
  "/admin/settings": "הגדרות",
  "/admin/media": "ספריית מדיה",
  "/admin/activity": "יומן פעילות",
  "/admin/orders": "הזמנות",
  "/admin/coupons": "קופונים",
  "/admin/customers": "לקוחות",
  "/admin/design": "עיצוב ועריכת נושא",
};

export function AdminTopbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const pageTitle = PAGE_TITLES[pathname] ?? "ניהול";

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  return (
    <>
      <header className="flex items-center justify-between h-16 px-4 md:px-6 border-b border-white/10 bg-[#111111] shrink-0">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="md:hidden p-2 -mr-2 text-white/60 hover:text-white"
          aria-label="פתח תפריט"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page title */}
        <h1 className="text-lg font-bold text-white">{pageTitle}</h1>

        {/* View site link */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span className="hidden sm:inline">צפה באתר</span>
        </a>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer */}
          <div className="absolute inset-y-0 right-0 w-72 bg-[#111111] border-l border-white/10 flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
              <span className="flex items-center gap-2">
                <NextImage
                  src="/logo.png"
                  alt="TOP ציפויים"
                  width={100}
                  height={36}
                  className="h-7 w-auto"
                />
                <span className="text-xs text-brand-orange font-semibold">ניהול</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 -ml-2 text-white/60 hover:text-white"
                aria-label="סגור תפריט"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 px-3">
              <ul className="space-y-0.5">
                {MOBILE_NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150",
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
            </nav>

            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-150"
              >
                <LogOut className="w-4.5 h-4.5" strokeWidth={1.8} />
                התנתק
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
