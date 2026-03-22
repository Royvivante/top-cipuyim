"use client";

import { AdminEditButton } from "./admin-edit-button";

interface AdminEditWrapperProps {
  editHref: string;
  label?: string;
  children: React.ReactNode;
}

export function AdminEditWrapper({ editHref, label, children }: AdminEditWrapperProps) {
  return (
    <div className="relative">
      <AdminEditButton href={editHref} label={label} />
      {children}
    </div>
  );
}
