"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  ArrowUpDown,
  Loader2,
  Trash2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { toggleProductVisibility, deleteProduct, moveProductOrder } from "@/lib/actions/products";
import { useRouter } from "next/navigation";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  stock: number;
  is_best_seller: boolean;
  is_new: boolean;
  is_visible: boolean;
  created_at: string;
  sort_order: number;
  categoryName: string;
}

type SortKey = "name" | "price" | "stock" | "sort_order" | "created_at";
type SortDir = "asc" | "desc";
type FilterVisibility = "all" | "visible" | "hidden";

export function ProductsListClient({
  products,
}: {
  products: AdminProduct[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterVisibility>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("sort_order");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  const categoryNames = useMemo(() => {
    const names = [...new Set(products.map((p) => p.categoryName).filter(Boolean))];
    names.sort((a, b) => a.localeCompare(b, "he"));
    return names;
  }, [products]);

  const filtered = useMemo(() => {
    let items = [...products];

    // Search
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    // Filter visibility
    if (filter === "visible") items = items.filter((p) => p.is_visible);
    if (filter === "hidden") items = items.filter((p) => !p.is_visible);

    // Filter category
    if (categoryFilter !== "all") items = items.filter((p) => p.categoryName === categoryFilter);

    // Sort
    items.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = a.name.localeCompare(b.name, "he");
          break;
        case "price":
          cmp = a.price - b.price;
          break;
        case "stock":
          cmp = a.stock - b.stock;
          break;
        case "sort_order":
          cmp = a.sort_order - b.sort_order;
          break;
        case "created_at":
          cmp = a.created_at.localeCompare(b.created_at);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return items;
  }, [products, search, filter, categoryFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setReorderingId(id);
    await moveProductOrder(id, direction);
    router.refresh();
    setReorderingId(null);
  }

  async function handleToggleVisibility(id: string, current: boolean) {
    setTogglingId(id);
    await toggleProductVisibility(id, !current);
    router.refresh();
    setTogglingId(null);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const result = await deleteProduct(id);
    if (!result.success) {
      alert(result.error ?? "שגיאה במחיקה");
    }
    setConfirmDeleteId(null);
    setDeletingId(null);
    router.refresh();
  }

  const sortIcon = (key: SortKey) =>
    sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : "";

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full sm:max-w-xs">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input
            type="text"
            placeholder="חיפוש מוצר..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        {/* Visibility filter */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as FilterVisibility)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        >
          <option value="all">הכל</option>
          <option value="visible">גלוי</option>
          <option value="hidden">מוסתר</option>
        </select>

        {/* Category filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        >
          <option value="all">כל הקטגוריות</option>
          {categoryNames.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>

        <div className="flex-1" />

        {/* Count */}
        <span className="text-sm text-white/40">
          {filtered.length} מתוך {products.length}
        </span>

        {/* New product */}
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          מוצר חדש
        </Link>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="text-center px-2 py-3 font-medium text-white/50 w-14">
                  <button
                    onClick={() => toggleSort("sort_order")}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    סדר
                    <ArrowUpDown className="w-3 h-3" />
                    {sortIcon("sort_order")}
                  </button>
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  <button
                    onClick={() => toggleSort("name")}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    שם
                    <ArrowUpDown className="w-3 h-3" />
                    {sortIcon("name")}
                  </button>
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  קטגוריה
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  <button
                    onClick={() => toggleSort("price")}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    מחיר
                    <ArrowUpDown className="w-3 h-3" />
                    {sortIcon("price")}
                  </button>
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  <button
                    onClick={() => toggleSort("stock")}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    מלאי
                    <ArrowUpDown className="w-3 h-3" />
                    {sortIcon("stock")}
                  </button>
                </th>
                <th className="text-center px-4 py-3 font-medium text-white/50">
                  נראות
                </th>
                <th className="text-center px-4 py-3 font-medium text-white/50">
                  פעולות
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-white/40"
                  >
                    {search || filter !== "all"
                      ? "לא נמצאו מוצרים תואמים"
                      : "אין מוצרים עדיין"}
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                  >
                    {/* Sort Order */}
                    <td className="px-2 py-3 text-center">
                      {sortKey === "sort_order" && sortDir === "asc" ? (
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            onClick={() => handleMove(product.id, "up")}
                            disabled={reorderingId !== null}
                            className="p-0.5 rounded hover:bg-white/10 transition-colors disabled:opacity-30"
                            title="הזז למעלה"
                          >
                            {reorderingId === product.id ? (
                              <Loader2 className="w-3.5 h-3.5 text-white/50 animate-spin" />
                            ) : (
                              <ChevronUp className="w-3.5 h-3.5 text-white/40" />
                            )}
                          </button>
                          <span className="w-7 text-center text-xs text-white/50 tabular-nums">
                            {product.sort_order}
                          </span>
                          <button
                            onClick={() => handleMove(product.id, "down")}
                            disabled={reorderingId !== null}
                            className="p-0.5 rounded hover:bg-white/10 transition-colors disabled:opacity-30"
                            title="הזז למטה"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-white/5 text-xs text-white/50 tabular-nums">
                          {product.sort_order}
                        </span>
                      )}
                    </td>

                    {/* Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="text-white font-medium hover:text-brand-orange transition-colors"
                        >
                          {product.name}
                        </Link>
                        {product.is_best_seller && (
                          <span className="text-[10px] bg-brand-orange/20 text-brand-orange px-1.5 py-0.5 rounded font-bold">
                            נמכר
                          </span>
                        )}
                        {product.is_new && (
                          <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded font-bold">
                            חדש
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3 text-white/60">
                      {product.categoryName || "—"}
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 text-white/60 tabular-nums" dir="ltr">
                      {product.sale_price ? (
                        <span>
                          <span className="line-through text-white/30 mr-1">
                            {"\u20AA"}{product.price}
                          </span>
                          {"\u20AA"}{product.sale_price}
                        </span>
                      ) : (
                        <span>{"\u20AA"}{product.price}</span>
                      )}
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-3 tabular-nums" dir="ltr">
                      <span
                        className={
                          product.stock === 0
                            ? "text-red-400"
                            : product.stock <= 5
                              ? "text-yellow-400"
                              : "text-white/60"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>

                    {/* Visibility toggle */}
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          handleToggleVisibility(product.id, product.is_visible)
                        }
                        disabled={togglingId === product.id}
                        className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                        title={product.is_visible ? "הסתר" : "הצג"}
                      >
                        {togglingId === product.id ? (
                          <Loader2 className="w-4 h-4 text-white/50 animate-spin mx-auto" />
                        ) : product.is_visible ? (
                          <Eye className="w-4 h-4 text-green-400 mx-auto" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-white/30 mx-auto" />
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors"
                        >
                          עריכה
                        </Link>
                        {confirmDeleteId === product.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(product.id)}
                              disabled={deletingId === product.id}
                              className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                            >
                              {deletingId === product.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                "אישור"
                              )}
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-white/40 hover:text-white/60 transition-colors"
                            >
                              ביטול
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="p-1 rounded hover:bg-white/10 transition-colors"
                            title="מחק"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
