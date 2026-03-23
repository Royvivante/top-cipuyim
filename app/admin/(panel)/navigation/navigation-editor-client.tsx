"use client";

import { useState } from "react";
import {
  Plus,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Loader2,
  Trash2,
  ExternalLink,
  Pencil,
  X,
  Check,
} from "lucide-react";
import {
  createNavLink,
  updateNavLink,
  deleteNavLink,
  toggleNavLinkVisibility,
  moveNavLinkOrder,
} from "@/lib/actions/navigation";
import { useRouter } from "next/navigation";

type GroupKey = "header" | "info" | "legal";

interface AdminNavLink {
  id: string;
  groupKey: GroupKey;
  label: string;
  href: string;
  isExternal: boolean;
  target: string;
  sortOrder: number;
  isVisible: boolean;
}

interface EditingLink {
  label: string;
  href: string;
  isExternal: boolean;
}

const GROUP_LABELS: Record<string, string> = {
  header: "ניווט עליון (Navbar)",
  info: "מידע",
  legal: "משפטי",
};

function NavGroup({
  groupKey,
  links,
  loadingId,
  onToggleVisibility,
  onMove,
  onDelete,
  onEdit,
  onAdd,
}: {
  groupKey: GroupKey;
  links: AdminNavLink[];
  loadingId: string | null;
  onToggleVisibility: (id: string, current: boolean) => void;
  onMove: (id: string, groupKey: string, direction: "up" | "down") => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, data: EditingLink) => void;
  onAdd: (groupKey: GroupKey) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditingLink>({
    label: "",
    href: "",
    isExternal: false,
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function startEdit(link: AdminNavLink) {
    setEditingId(link.id);
    setEditForm({
      label: link.label,
      href: link.href,
      isExternal: link.isExternal,
    });
  }

  function saveEdit(id: string) {
    onEdit(id, editForm);
    setEditingId(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/70">
          {GROUP_LABELS[groupKey]}
        </h3>
        <button
          onClick={() => onAdd(groupKey)}
          className="inline-flex items-center gap-1 text-xs text-brand-orange hover:text-brand-orange-hover font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף קישור
        </button>
      </div>

      <div className="space-y-1">
        {links.length === 0 ? (
          <p className="text-center text-white/30 py-6 text-sm">
            אין קישורים בקבוצה זו
          </p>
        ) : (
          links.map((link, idx) => {
            const isLoading = loadingId === link.id;
            const isEditing = editingId === link.id;

            return (
              <div
                key={link.id}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 hover:border-white/20 transition-colors"
              >
                {/* Reorder */}
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button
                    onClick={() => onMove(link.id, groupKey, "up")}
                    disabled={idx === 0 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                  >
                    <ChevronUp className="w-3 h-3 text-white/50" />
                  </button>
                  <button
                    onClick={() => onMove(link.id, groupKey, "down")}
                    disabled={idx === links.length - 1 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                  >
                    <ChevronDown className="w-3 h-3 text-white/50" />
                  </button>
                </div>

                {isEditing ? (
                  /* Edit mode */
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={editForm.label}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, label: e.target.value }))
                      }
                      placeholder="תווית"
                      className="w-28 bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-brand-orange transition-colors"
                    />
                    <input
                      type="text"
                      value={editForm.href}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, href: e.target.value }))
                      }
                      placeholder="קישור (URL)"
                      dir="ltr"
                      className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-brand-orange transition-colors font-mono"
                    />
                    <label className="flex items-center gap-1 text-[10px] text-white/40 shrink-0">
                      <input
                        type="checkbox"
                        checked={editForm.isExternal}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            isExternal: e.target.checked,
                          }))
                        }
                        className="rounded"
                      />
                      חיצוני
                    </label>
                    <button
                      onClick={() => saveEdit(link.id)}
                      className="p-1 rounded hover:bg-green-500/20 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-white/40" />
                    </button>
                  </div>
                ) : (
                  /* View mode */
                  <>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-white truncate">
                          {link.label}
                        </span>
                        {link.isExternal && (
                          <ExternalLink className="w-3 h-3 text-white/30 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-white/30 font-mono truncate" dir="ltr">
                        {link.href}
                      </p>
                    </div>

                    {isLoading && (
                      <Loader2 className="w-3.5 h-3.5 text-white/30 animate-spin shrink-0" />
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() =>
                          onToggleVisibility(link.id, link.isVisible)
                        }
                        disabled={isLoading}
                        className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                        title={link.isVisible ? "הסתר" : "הצג"}
                      >
                        {link.isVisible ? (
                          <Eye className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-white/30" />
                        )}
                      </button>
                      <button
                        onClick={() => startEdit(link)}
                        className="p-1 rounded hover:bg-white/10 transition-colors"
                        title="ערוך"
                      >
                        <Pencil className="w-3.5 h-3.5 text-white/40" />
                      </button>
                      {confirmDeleteId === link.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              onDelete(link.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-[10px] text-red-400 hover:text-red-300 font-bold transition-colors"
                          >
                            אישור
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[10px] text-white/40 hover:text-white/60 transition-colors"
                          >
                            ביטול
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(link.id)}
                          className="p-1 rounded hover:bg-white/10 transition-colors"
                          title="מחק"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function NavigationEditorClient({
  links,
}: {
  links: AdminNavLink[];
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const headerLinks = links.filter((l) => l.groupKey === "header");
  const infoLinks = links.filter((l) => l.groupKey === "info");
  const legalLinks = links.filter((l) => l.groupKey === "legal");

  async function handleToggleVisibility(id: string, current: boolean) {
    setLoadingId(id);
    await toggleNavLinkVisibility(id, !current);
    router.refresh();
    setLoadingId(null);
  }

  async function handleMove(
    id: string,
    groupKey: string,
    direction: "up" | "down"
  ) {
    setLoadingId(id);
    await moveNavLinkOrder(id, groupKey, direction);
    router.refresh();
    setLoadingId(null);
  }

  async function handleDelete(id: string) {
    setLoadingId(id);
    await deleteNavLink(id);
    router.refresh();
    setLoadingId(null);
  }

  async function handleEdit(id: string, data: EditingLink) {
    setLoadingId(id);
    const link = links.find((l) => l.id === id);
    if (!link) return;

    await updateNavLink(id, {
      groupKey: link.groupKey,
      label: data.label,
      href: data.href,
      isExternal: data.isExternal,
      target: data.isExternal ? "_blank" : "_self",
      sortOrder: link.sortOrder,
      isVisible: link.isVisible,
    });
    router.refresh();
    setLoadingId(null);
  }

  async function handleAdd(groupKey: GroupKey) {
    setLoadingId("new");
    const groupLinks = links.filter((l) => l.groupKey === groupKey);
    const maxSort = groupLinks.reduce(
      (max, l) => Math.max(max, l.sortOrder),
      0
    );

    await createNavLink({
      groupKey,
      label: "קישור חדש",
      href: "/",
      isExternal: false,
      target: "_self",
      sortOrder: maxSort + 1,
      isVisible: true,
    });
    router.refresh();
    setLoadingId(null);
  }

  const groupProps = {
    loadingId,
    onToggleVisibility: handleToggleVisibility,
    onMove: handleMove,
    onDelete: handleDelete,
    onEdit: handleEdit,
    onAdd: handleAdd,
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <NavGroup groupKey="header" links={headerLinks} {...groupProps} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <NavGroup groupKey="info" links={infoLinks} {...groupProps} />
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <NavGroup groupKey="legal" links={legalLinks} {...groupProps} />
        </div>
      </div>
    </div>
  );
}
