"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useIsAdmin } from "./admin-edit-context";

interface AdminEditButtonProps {
  href: string;
  label?: string;
}

export function AdminEditButton({ href, label }: AdminEditButtonProps) {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;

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
