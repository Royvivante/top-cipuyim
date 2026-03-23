"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useIsAdmin, useEditMode } from "./admin-edit-context";

interface AdminEditButtonProps {
  href: string;
  label?: string;
}

export function AdminEditButton({ href, label }: AdminEditButtonProps) {
  const isAdmin = useIsAdmin();
  const editMode = useEditMode();
  if (!isAdmin) return null;

  if (editMode) {
    return (
      <Link
        href={href}
        className="absolute start-2 top-2 z-50 flex items-center gap-1.5 bg-brand-orange text-white shadow-lg hover:bg-brand-orange-hover transition-colors duration-150 px-3 py-1.5 rounded-full text-xs font-semibold"
      >
        <Pencil className="w-3 h-3" />
        {label ?? "עריכה"}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      title={label ?? "עריכה"}
      className="absolute start-2 top-2 z-50 flex items-center justify-center w-7 h-7 rounded-full bg-brand-orange text-white shadow-lg hover:bg-brand-orange-hover transition-colors duration-150"
    >
      <Pencil className="w-3.5 h-3.5" />
    </Link>
  );
}
