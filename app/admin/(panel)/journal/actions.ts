"use server";

import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import {
  JOURNAL_CATEGORIES,
  journalGenerateSchema,
  journalPostInputSchema,
  sectionSlug,
  slugifyTitle,
  type JournalPostInput,
} from "@/lib/journal/model";
import { journalSystemPrompt } from "@/lib/journal/voice";
import { createServiceClient } from "@/lib/supabase/admin";
import { isOpenAIConfigured } from "@/lib/supabase/env";

export type JournalActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

const draftSchema = z.object({
  category: z.enum(JOURNAL_CATEGORIES),
  title: z.string(),
  excerpt: z.string(),
  dek: z.string(),
  coverAlt: z.string(),
  caption: z.string(),
  sections: z
    .array(
      z.object({
        title: z.string(),
        minutes: z.number().int().min(1).max(4),
        paragraphs: z.array(z.string()).min(1).max(4),
        quote: z.string(),
      }),
    )
    .min(3)
    .max(5),
});

export type GeneratedJournal = {
  category: (typeof JOURNAL_CATEGORIES)[number];
  title: string;
  slug: string;
  excerpt: string;
  dek: string;
  coverAlt: string;
  caption: string;
  sourcePrompt: string;
  sections: {
    slug: string;
    title: string;
    minutes: number;
    paragraphs: string[];
    quote: string;
  }[];
};

function clean(value: string, max: number) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function saveFailure(error: { code?: string; message?: string } | null) {
  const message = error?.message ?? "";
  if (error?.code === "42501" || /permission denied/i.test(message)) {
    return "The database refused the save. In the Supabase SQL editor, grant service_role select, insert, update, and delete on journal_posts, leads, and site_copy.";
  }
  if (/invalid api key|jwt/i.test(message)) {
    return "SUPABASE_SERVICE_ROLE_KEY was rejected. Paste the service_role secret from Supabase, then redeploy.";
  }
  return "The entry could not be saved.";
}

function refreshJournal(slug: string, previousSlug?: string) {
  updateTag("journal");
  revalidatePath("/journal");
  revalidatePath(`/journal/${slug}`);
  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/journal/${previousSlug}`);
  }
  revalidatePath("/sitemap.xml");
}

export async function generateJournalDraft(input: {
  mode: "topic" | "article";
  source: string;
  notes: string;
}): Promise<{ ok: true; draft: GeneratedJournal } | { ok: false; error: string }> {
  await requireAdmin();
  const parsed = journalGenerateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Add a topic, or paste the article you want this entry to grow from.",
    };
  }
  if (!isOpenAIConfigured()) {
    return { ok: false, error: "Add OPENAI_API_KEY before generating a draft." };
  }

  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const modelId = process.env.OPENAI_MODEL?.trim() || "gpt-5.6-luna";
  const sourceLabel =
    parsed.data.mode === "article" ? "Reference material" : "Topic";
  const prompt = [
    parsed.data.mode === "article"
      ? "Rewrite the reference material as an original JAIA Health journal entry. Do not copy its sentences or present its results as ours."
      : "Write an original JAIA Health journal entry on this topic.",
    "",
    `${sourceLabel}:`,
    parsed.data.source,
    parsed.data.notes
      ? `\nAngle to emphasize:\n${parsed.data.notes}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const result = await generateObject({
      model: openai(modelId),
      schema: draftSchema,
      schemaName: "JaiaJournalEntry",
      schemaDescription:
        "An original JAIA Health journal entry for independent practices.",
      system: await journalSystemPrompt(),
      prompt,
      maxOutputTokens: 8000,
      providerOptions: {
        openai: { reasoningEffort: "low" },
      },
    });

    const draft = result.object;
    const used = new Set<string>();
    const storedSource = [
      parsed.data.mode === "article" ? "From a pasted article." : "From a topic.",
      parsed.data.notes ? `Angle: ${parsed.data.notes}` : "",
      "",
      parsed.data.source,
    ]
      .filter((line) => line !== "")
      .join("\n")
      .slice(0, 20000);

    return {
      ok: true,
      draft: {
        category: draft.category,
        title: clean(draft.title, 160),
        slug: slugifyTitle(draft.title),
        excerpt: clean(draft.excerpt, 360),
        dek: clean(draft.dek, 500),
        coverAlt: clean(draft.coverAlt, 220) || "A setting inside an independent practice",
        caption: clean(draft.caption, 280),
        sourcePrompt: storedSource,
        sections: draft.sections.map((section, index) => {
          const title = clean(section.title, 160);
          const quote = section.quote ? clean(section.quote, 500) : "";
          return {
            slug: sectionSlug(title, index, used),
            title,
            minutes: section.minutes,
            paragraphs: section.paragraphs
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .slice(0, 4),
            quote,
          };
        }),
      },
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    console.error("journal draft failed", detail || "unknown");
    const safe =
      detail &&
      detail.length < 180 &&
      !/sk-|eyJ|bearer|api[_-]?key/i.test(detail)
        ? ` ${detail}`
        : "";
    return {
      ok: false,
      error: `The draft could not be written. Check OPENAI_API_KEY and OPENAI_MODEL, then try again.${safe}`,
    };
  }
}

export async function saveJournalPost(
  input: JournalPostInput,
): Promise<JournalActionResult> {
  await requireAdmin();
  const parsed = journalPostInputSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path.join(" → ");
    return {
      ok: false,
      error: path ? `${path}: ${issue.message}` : "Check the entry and try again.",
    };
  }

  const value = parsed.data;
  let supabase;
  try {
    supabase = createServiceClient();
  } catch {
    return {
      ok: false,
      error: "Add SUPABASE_SERVICE_ROLE_KEY before saving an entry.",
    };
  }
  const { data: clash, error: clashError } = await supabase
    .from("journal_posts")
    .select("id")
    .eq("slug", value.slug)
    .maybeSingle();

  if (clashError) {
    console.error("journal slug check failed", clashError.code, clashError.message);
    return { ok: false, error: saveFailure(clashError) };
  }
  if (clash && clash.id !== value.id) {
    return { ok: false, error: "That web address is already used by another entry." };
  }

  let publishedAt: string | null = null;
  let previousSlug: string | undefined;
  if (value.id) {
    const { data: existing } = await supabase
      .from("journal_posts")
      .select("published_at, slug")
      .eq("id", value.id)
      .maybeSingle();
    publishedAt = (existing?.published_at as string | null) ?? null;
    previousSlug = existing?.slug as string | undefined;
  }
  if (value.status === "published" && !publishedAt) {
    publishedAt = new Date().toISOString();
  }

  const row = {
    slug: value.slug,
    status: value.status,
    category: value.category,
    title: value.title,
    excerpt: value.excerpt,
    dek: value.dek,
    sections: value.sections.map((section) => ({
      ...section,
      quote: section.quote?.trim() ? section.quote.trim() : undefined,
    })),
    cover_image: value.coverImage,
    cover_alt: value.coverAlt,
    caption: value.caption,
    author_name: value.authorName,
    author_role: value.authorRole,
    published_at: publishedAt,
    source_prompt: value.sourcePrompt,
  };

  if (value.id) {
    const { error } = await supabase.from("journal_posts").update(row).eq("id", value.id);
    if (error) {
      console.error("journal update failed", error.code, error.message);
      return { ok: false, error: saveFailure(error) };
    }
    refreshJournal(value.slug, previousSlug);
    return { ok: true, id: value.id };
  }

  const { data, error } = await supabase
    .from("journal_posts")
    .insert(row)
    .select("id")
    .single();
  if (error || !data) {
    console.error("journal insert failed", error?.code, error?.message);
    return { ok: false, error: saveFailure(error) };
  }
  refreshJournal(value.slug);
  return { ok: true, id: data.id as string };
}

export async function deleteJournalPost(id: string, slug: string) {
  await requireAdmin();
  const supabase = createServiceClient();
  const { error } = await supabase.from("journal_posts").delete().eq("id", id);
  if (error) console.error("journal delete failed", error.code);
  refreshJournal(slug);
  redirect("/admin/journal");
}
