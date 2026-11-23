import { createClient } from "@supabase/supabase-js";

import { supabaseServiceKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Service-role client. Bypasses RLS. Use only after an admin check, or for
 * the public inquiry insert (visitors must not get a direct insert policy).
 */
export function createServiceClient() {
  const url = supabaseUrl();
  const key = supabaseServiceKey();
  if (!url || !key) {
    throw new Error("Supabase service role is not configured");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
