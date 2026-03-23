"use client";

import { AdminEditButton } from "./admin-edit-button";
import { useEditMode, useIsAdmin } from "./admin-edit-context";

interface AdminEditWrapperProps {
  editHref: string;
  label?: string;
  children: React.ReactNode;
}

export function AdminEditWrapper({ editHref, label, children }: AdminEditWrapperProps) {
  const isAdmin = useIsAdmin();
  const editMode = useEditMode();

  return (
    <div className={`relative ${isAdmin && editMode ? "ring-2 ring-dashed ring-brand-orange/50 rounded-lg" : ""}`}>
      <AdminEditButton href={editHref} label={label} />
      {children}
    </div>
  );
}
