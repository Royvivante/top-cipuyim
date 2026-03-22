import { createClient } from "@/lib/supabase/server";

/** Reusable Supabase server client getter */
export function getSupabase() {
  return createClient();
}

// Re-export getImageUrl from client-safe module for backward compatibility
export { getImageUrl } from "@/lib/utils/image";
