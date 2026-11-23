import { unstable_cache } from "next/cache";
import { cache } from "react";

import {
  isJournalCategory,
  parseSections,
  type JournalPost,
} from "@/lib/journal/model";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

type JournalRow = {
  id: string;
  slug: string;
  status: "draft" | "published";
  category: string;
  title: string;
  excerpt: string;
  dek: string;
  sections: unknown;
  cover_image: string;
  cover_alt: string;
  caption: string;
  author_name: string;
  author_role: string;
  published_at: string | null;
  source_prompt: string;
  created_at: string;
  updated_at: string;
};

export function rowToPost(row: JournalRow): JournalPost | null {
  if (!isJournalCategory(row.category)) return null;
  return {
    id: row.id,
    slug: row.slug,
    status: row.status,
    category: row.category,
    title: row.title,
    excerpt: row.excerpt,
    dek: row.dek,
    sections: parseSections(row.sections),
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    caption: row.caption,
    authorName: row.author_name,
    authorRole: row.author_role,
    publishedAt: row.published_at,
    sourcePrompt: row.source_prompt,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function loadPublishedPosts(): Promise<JournalPost[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("journal_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error || !data) return [];
    return (data as JournalRow[]).flatMap((row) => {
      const post = rowToPost(row);
      return post ? [post] : [];
    });
  } catch {
    return [];
  }
}

const readPublishedPosts = unstable_cache(loadPublishedPosts, ["journal-published-v1"], {
  tags: ["journal"],
  revalidate: 60,
});

export const getPublishedJournalPosts = cache(async () => readPublishedPosts());

export async function getPublishedJournalPost(slug: string): Promise<JournalPost | null> {
  const posts = await getPublishedJournalPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function listJournalPostsAdmin(): Promise<{
  posts: JournalPost[];
  error: string | null;
}> {
  let supabase;
  try {
    supabase = createServiceClient();
  } catch {
    return {
      posts: [],
      error: "Add SUPABASE_SERVICE_ROLE_KEY before journal entries can be loaded.",
    };
  }
  const { data, error } = await supabase
    .from("journal_posts")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("journal list failed", error.code);
    const missing =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      /does not exist|schema cache/i.test(error.message);
    const denied = error.code === "42501" || /permission denied/i.test(error.message);
    return {
      posts: [],
      error: missing
        ? "The journal table is missing. Run supabase/schema.sql in the Supabase SQL editor."
        : denied
          ? "The database refused to load entries. Grant service_role access to journal_posts in the Supabase SQL editor."
          : "Journal entries could not be loaded.",
    };
  }
  return {
    posts: ((data ?? []) as JournalRow[]).flatMap((row) => {
      const post = rowToPost(row);
      return post ? [post] : [];
    }),
    error: null,
  };
}

export async function getJournalPostAdmin(id: string): Promise<JournalPost | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("journal_posts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return rowToPost(data as JournalRow);
}

export async function getJournalPostBySlugAdmin(slug: string): Promise<JournalPost | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("journal_posts")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  return rowToPost(data as JournalRow);
}
