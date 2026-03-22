"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const AdminEditContext = createContext(false);

export function useIsAdmin() {
  return useContext(AdminEditContext);
}

export function AdminEditProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);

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

  return (
    <AdminEditContext.Provider value={isAdmin}>
      {children}
    </AdminEditContext.Provider>
  );
}
