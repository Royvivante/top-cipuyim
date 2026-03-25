import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { serverEnv } from "@/lib/env";

/**
 * Service-role Supabase client — bypasses RLS.
 * Used exclusively in webhook routes and server-side trusted operations.
 * NEVER expose this client to the browser.
 */
export function createServiceClient() {
  const env = serverEnv();
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY
  );
}
