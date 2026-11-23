"use server";

import { revalidatePath, updateTag } from "next/cache";

import { requireAdmin } from "@/lib/auth";
import {
  initialsFromName,
  isSiteCopyKey,
  siteCopySchemas,
  type SiteCopyKey,
} from "@/lib/site-copy-schema";
import { createServiceClient } from "@/lib/supabase/admin";

export type CopyActionResult = { ok: true } | { ok: false; error: string };

function refreshCopy() {
  updateTag("site-copy");
  revalidatePath("/", "layout");
}

export async function saveSiteCopy(
  key: string,
  data: unknown,
): Promise<CopyActionResult> {
  await requireAdmin();
  if (!isSiteCopyKey(key)) return { ok: false, error: "Unknown content section." };

  let value = data;
  if (key === "testimonials" && Array.isArray(data)) {
    value = data.map((item) => {
      if (!item || typeof item !== "object") return item;
      const record = item as Record<string, unknown>;
      const initials =
        typeof record.initials === "string" && record.initials.trim()
          ? record.initials
          : initialsFromName(typeof record.name === "string" ? record.name : "");
      return { ...record, initials };
    });
  }

  const parsed = siteCopySchemas[key as SiteCopyKey].safeParse(value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path.join(" → ");
    return {
      ok: false,
      error: path ? `${path}: ${issue.message}` : "Check the fields and try again.",
    };
  }

  const supabase = createServiceClient();
  const { error } = await supabase.from("site_copy").upsert({
    key,
    data: parsed.data,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("site copy save failed", error.code);
    return { ok: false, error: "The copy could not be saved." };
  }

  refreshCopy();
  return { ok: true };
}

export async function resetSiteCopy(key: string): Promise<CopyActionResult> {
  await requireAdmin();
  if (!isSiteCopyKey(key)) return { ok: false, error: "Unknown content section." };

  const supabase = createServiceClient();
  const { error } = await supabase.from("site_copy").delete().eq("key", key);
  if (error) {
    console.error("site copy reset failed", error.code);
    return { ok: false, error: "The section could not be reset." };
  }

  refreshCopy();
  return { ok: true };
}
