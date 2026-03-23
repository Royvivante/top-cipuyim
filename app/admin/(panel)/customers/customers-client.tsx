"use client";

import { useState } from "react";
import { Users, Search, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateCustomerTags } from "@/lib/actions/customers";
import { useRouter } from "next/navigation";

interface Customer {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  order_count: number;
  total_spent: number;
  tags: string[];
  first_order_at: string | null;
  last_order_at: string | null;
}

interface Props {
  customers: Customer[];
}

const COMMON_TAGS = ["VIP", "חוזר", "בעייתי", "עסקי"];

export function CustomersClient({ customers }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [editingTagsFor, setEditingTagsFor] = useState<string | null>(null);
  const [newTag, setNewTag] = useState("");

  // Get all unique tags across customers
  const allTags = [...new Set(customers.flatMap((c) => c.tags))].sort();

  const filtered = customers.filter((c) => {
    if (tagFilter && !c.tags.includes(tagFilter)) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (c.name ?? "").toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function handleAddTag(customerId: string, currentTags: string[], tag: string) {
    if (!tag.trim() || currentTags.includes(tag.trim())) return;
    await updateCustomerTags(customerId, [...currentTags, tag.trim()]);
    setNewTag("");
    router.refresh();
  }

  async function handleRemoveTag(customerId: string, currentTags: string[], tag: string) {
    await updateCustomerTags(customerId, currentTags.filter((t) => t !== tag));
    router.refresh();
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-orange" />
            לקוחות
          </h2>
          <p className="text-sm text-white/50 mt-1">
            {customers.length} לקוחות רשומים
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש לפי שם, טלפון או אימייל..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-10 pl-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-orange transition-colors"
          />
        </div>
        {allTags.length > 0 && (
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange"
          >
            <option value="">כל התגיות</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-white/40">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>אין לקוחות להצגה</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-right py-3 px-4 text-white/50 font-medium">שם</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">טלפון</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">אימייל</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">הזמנות</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סה״כ הוציא</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">הזמנה אחרונה</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">תגיות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((customer) => (
                <tr key={customer.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 text-white font-medium">
                    {customer.name || "—"}
                  </td>
                  <td className="py-3 px-4 text-white/70 font-accent text-ltr">
                    <a
                      href={`/admin/orders?search=${encodeURIComponent(customer.phone)}`}
                      className="hover:text-brand-orange transition-colors"
                    >
                      {customer.phone}
                    </a>
                  </td>
                  <td className="py-3 px-4 text-white/50 font-accent text-ltr text-xs">
                    {customer.email || "—"}
                  </td>
                  <td className="py-3 px-4 text-white font-accent text-ltr font-bold">
                    {customer.order_count}
                  </td>
                  <td className="py-3 px-4 text-white tabular-nums-ltr font-bold">
                    ₪{customer.total_spent.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-white/50 text-xs font-accent text-ltr">
                    {customer.last_order_at
                      ? new Date(customer.last_order_at).toLocaleDateString("he-IL")
                      : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-1">
                      {customer.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange border border-brand-orange/20"
                        >
                          {tag}
                          {editingTagsFor === customer.id && (
                            <button
                              onClick={() => handleRemoveTag(customer.id, customer.tags, tag)}
                              className="hover:text-red-400"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                      {editingTagsFor === customer.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleAddTag(customer.id, customer.tags, newTag);
                              }
                            }}
                            placeholder="תגית..."
                            className="w-20 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none focus:border-brand-orange"
                            autoFocus
                          />
                          {COMMON_TAGS.filter((t) => !customer.tags.includes(t)).slice(0, 2).map((tag) => (
                            <button
                              key={tag}
                              onClick={() => handleAddTag(customer.id, customer.tags, tag)}
                              className="text-xs px-1.5 py-0.5 rounded bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              +{tag}
                            </button>
                          ))}
                          <button
                            onClick={() => { setEditingTagsFor(null); setNewTag(""); }}
                            className="text-white/30 hover:text-white/60"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setEditingTagsFor(customer.id)}
                          className="text-white/20 hover:text-brand-orange transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
