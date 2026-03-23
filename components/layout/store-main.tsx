"use client";

import { useIsAdmin } from "@/components/admin/admin-edit-context";

export function StoreMain({ children }: { children: React.ReactNode }) {
  const isAdmin = useIsAdmin();

  return (
    <main
      id="main-content"
      className="pb-action-bar"
      style={isAdmin ? { paddingTop: 40 } : undefined}
    >
      {children}
    </main>
  );
}
