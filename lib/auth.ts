import { redirect } from "next/navigation";

import { isAdminEmail } from "@/lib/admin-access";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAuthClient } from "@/lib/supabase/server";

export async function getAuthUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

/** Server-side admin check. Proxy is only an optimistic redirect. */
export async function requireAdmin() {
  const user = await getAuthUser();
  if (!user || !isAdminEmail(user.email)) {
    redirect("/admin/login");
  }
  return user;
}
