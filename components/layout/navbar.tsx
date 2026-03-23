"use client";

import { useMemo } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Search, ShoppingCart, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import { useIsAdmin } from "@/components/admin/admin-edit-context";
import type { Category } from "@/types/category";
import type { NavLink } from "@/lib/supabase/queries/navigation";

export interface NavbarProps {
  categories: Category[];
  siteNameHe: string;
  headerLinks: NavLink[];
}

export function Navbar({ categories, siteNameHe, headerLinks }: NavbarProps) {
  const pathname = usePathname();
  const isAdmin = useIsAdmin();

  const NAV_LINKS = useMemo(
    () => categories.map((c) => ({ label: c.name, href: `/products?categories=${c.slug}` })),
    [categories]
  );
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const prevCountRef = useRef(cartCount);
  const [badgePop, setBadgePop] = useState(false);

  // Pop animation when cart count changes
  useEffect(() => {
    if (cartCount !== prevCountRef.current && cartCount > 0) {
      setBadgePop(true);
      const timer = setTimeout(() => setBadgePop(false), 300);
      prevCountRef.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 z-50 transition-all duration-300 glass-dark",
        scrolled ? "h-16" : "h-20",
        isAdmin ? "top-10" : "top-0"
      )}
    >
      <AdminEditButton href="/admin/navigation" label="עריכת ניווט" />
      <div className="container-site flex items-center justify-between h-full">
        {/* Logo */}
        <Link
          href="/"
          className="shrink-0"
          aria-label={`${siteNameHe} — דף הבית`}
        >
          <Image
            src="/logo.png"
            alt="TOP ציפויים"
            width={140}
            height={50}
            className="h-10 w-auto"
            priority
          />
        </Link>

        {/* Desktop nav links */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="ניווט ראשי"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "&");
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "px-3 py-2 text-sm rounded-lg transition-colors duration-150",
                  isActive
                    ? "text-brand-orange font-semibold"
                    : "text-text-secondary hover:text-brand-orange"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          {headerLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            const Tag = link.isExternal ? "a" : Link;
            const extraProps = link.isExternal
              ? { href: link.href, target: link.target, rel: "noopener noreferrer" }
              : { href: link.href };
            return (
              <Tag
                key={link.href}
                {...extraProps}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "px-3 py-2 text-sm rounded-lg transition-colors duration-150",
                  isActive
                    ? "text-brand-orange font-semibold"
                    : "text-text-secondary hover:text-brand-orange"
                )}
              >
                {link.label}
              </Tag>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search (desktop) */}
          <button
            type="button"
            onClick={() => useUIStore.getState().openSearch()}
            className="hidden lg:flex items-center justify-center w-10 h-10 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors duration-150"
            aria-label="חיפוש מוצרים"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Cart (desktop) */}
          <button
            type="button"
            onClick={() => useUIStore.getState().openCart()}
            className="hidden lg:flex items-center justify-center w-10 h-10 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors duration-150 relative"
            aria-label={`עגלת קניות${hasHydrated && cartCount > 0 ? `, ${cartCount} פריטים` : ""}`}
          >
            <ShoppingCart className="w-5 h-5" />
            {hasHydrated && cartCount > 0 && (
              <span
                className="absolute -top-1 -left-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-brand-orange text-white text-[10px] font-bold font-accent leading-none px-1"
                style={badgePop ? { animation: "badge-pop 300ms var(--ease-smooth)" } : undefined}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>

          {/* CTA */}
          <Link
            href="/products"
            className="bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black"
          >
            לקטלוג
          </Link>

          {/* Hamburger (mobile) */}
          <button
            type="button"
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors duration-150"
            onClick={() => setMenuOpen(true)}
            aria-label="פתח תפריט"
            aria-expanded={menuOpen}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* ── Mobile menu ────────────────────────── */}

      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          menuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Panel */}
      <nav
        className={cn(
          "fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-brand-black border-l border-surface-line transition-transform duration-300 lg:hidden flex flex-col",
          menuOpen ? "translate-x-0" : "translate-x-full"
        )}
        aria-label="תפריט ניווט"
      >
        {/* Close row */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-surface-line shrink-0">
          <Image
            src="/logo.png"
            alt="TOP ציפויים"
            width={120}
            height={42}
            className="h-8 w-auto"
          />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="w-10 h-10 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
            aria-label="סגור תפריט"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Links */}
        <div className="flex-1 overflow-y-auto py-4 px-4">
          <p className="text-xs text-text-secondary font-medium uppercase tracking-widest mb-3 px-3">
            קטגוריות
          </p>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "&");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "block px-3 py-3 rounded-lg transition-colors duration-150",
                  isActive
                    ? "text-brand-orange bg-brand-orange-subtle font-semibold"
                    : "text-text-primary hover:text-brand-orange hover:bg-surface-elevated"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          <hr className="border-surface-line my-4" />

          <p className="text-xs text-text-secondary font-medium uppercase tracking-widest mb-3 px-3">
            מידע
          </p>
          {headerLinks.map((link) => {
            const isActive = pathname === link.href;
            const Tag = link.isExternal ? "a" : Link;
            const extraProps = link.isExternal
              ? { href: link.href, target: link.target, rel: "noopener noreferrer" }
              : { href: link.href };
            return (
              <Tag
                key={link.href}
                {...extraProps}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "block px-3 py-3 rounded-lg transition-colors duration-150",
                  isActive
                    ? "text-brand-orange bg-brand-orange-subtle font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
                )}
              >
                {link.label}
              </Tag>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="shrink-0 p-4 border-t border-surface-line">
          <Link
            href="/products"
            onClick={() => setMenuOpen(false)}
            className="block text-center bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold py-3 rounded-lg transition-colors duration-150"
          >
            לקטלוג המוצרים
          </Link>
        </div>
      </nav>
    </header>
  );
}
