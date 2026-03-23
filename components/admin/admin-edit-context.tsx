"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface AdminEditState {
  isAdmin: boolean;
  editMode: boolean;
  toggleEditMode: () => void;
}

const AdminEditContext = createContext<AdminEditState>({
  isAdmin: false,
  editMode: false,
  toggleEditMode: () => {},
});

export function useIsAdmin() {
  return useContext(AdminEditContext).isAdmin;
}

export function useEditMode() {
  return useContext(AdminEditContext).editMode;
}

export function useToggleEditMode() {
  return useContext(AdminEditContext).toggleEditMode;
}

export function AdminEditProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function check() {
      const { data: { user } } = await supabase.auth.getUser();
      setIsAdmin(user?.app_metadata?.role === "admin");
    }

    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(session?.user?.app_metadata?.role === "admin");
    });

    return () => subscription.unsubscribe();
  }, []);

  function toggleEditMode() {
    setEditMode((prev) => !prev);
  }

  return (
    <AdminEditContext.Provider value={{ isAdmin, editMode, toggleEditMode }}>
      {children}
    </AdminEditContext.Provider>
  );
}
