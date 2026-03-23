"use client";

import Link from "next/link";
import { LayoutDashboard, Home, Settings, Eye, EyeOff } from "lucide-react";
import { useIsAdmin, useEditMode, useToggleEditMode } from "./admin-edit-context";

export function AdminToolbar() {
  const isAdmin = useIsAdmin();
  const editMode = useEditMode();
  const toggleEditMode = useToggleEditMode();

  if (!isAdmin) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-[60] h-10 bg-[#1a1a1a]/95 backdrop-blur-sm border-b border-white/10 flex items-center justify-between px-4 text-xs">
      <div className="flex items-center gap-4">
        <span className="text-brand-orange font-semibold">מצב עריכה</span>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-1 text-white/50 hover:text-white transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            דשבורד
          </Link>
          <Link
            href="/admin/homepage"
            className="flex items-center gap-1 text-white/50 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            עמוד הבית
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center gap-1 text-white/50 hover:text-white transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            הגדרות
          </Link>
        </div>
      </div>

      <button
        onClick={toggleEditMode}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
          editMode
            ? "bg-brand-orange text-white"
            : "bg-white/10 text-white/60 hover:text-white"
        }`}
      >
        {editMode ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
        {editMode ? "עריכה פעילה" : "הפעל עריכה"}
      </button>
    </div>
  );
}
