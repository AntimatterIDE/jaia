import { unstable_cache } from "next/cache";
import { cache } from "react";

import {
  applySiteCopy,
  defaultSiteCopy,
  type SiteCopy,
} from "@/lib/site-copy-schema";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

async function loadSiteCopy(): Promise<SiteCopy> {
  const defaults = defaultSiteCopy();
  if (!isSupabaseConfigured()) return defaults;

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("site_copy").select("key, data");
    if (error || !data) return defaults;
    return applySiteCopy(defaults, data as { key: string; data: unknown }[]);
  } catch {
    return defaults;
  }
}

const readSiteCopy = unstable_cache(loadSiteCopy, ["site-copy-v1"], {
  tags: ["site-copy"],
  revalidate: 60,
});

export const getSiteCopy = cache(async (): Promise<SiteCopy> => readSiteCopy());
