"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";

import {
  deleteJournalPost,
  generateJournalDraft,
  saveJournalPost,
} from "@/app/admin/(panel)/journal/actions";
import {
  JOURNAL_CATEGORIES,
  JOURNAL_COVERS,
  paragraphsToText,
  sectionSlug,
  slugifyTitle,
  textToParagraphs,
  type JournalCategory,
  type JournalPost,
} from "@/lib/journal/model";

type SectionDraft = {
  slug: string;
  title: string;
  minutes: number;
  paragraphsText: string;
  quote: string;
};

type EditorState = {
  slug: string;
  slugTouched: boolean;
  category: JournalCategory;
  title: string;
  excerpt: string;
  dek: string;
  coverImage: string;
  coverAlt: string;
  caption: string;
  authorName: string;
  authorRole: string;
  sourcePrompt: string;
  sections: SectionDraft[];
};

const fieldClass =
  "border-brand-mist text-brand-ink w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none focus:border-brand-action";

function fromPost(post?: JournalPost): EditorState {
  if (!post) {
    return {
      slug: "",
      slugTouched: false,
      category: "Perspective",
      title: "",
      excerpt: "",
      dek: "",
      coverImage: JOURNAL_COVERS[0].src,
      coverAlt: JOURNAL_COVERS[0].alt,
      caption: "",
      authorName: "JAIA Health",
      authorRole: "JAIA Health",
      sourcePrompt: "",
      sections: [
        { slug: "opening", title: "", minutes: 2, paragraphsText: "", quote: "" },
      ],
    };
  }

  return {
    slug: post.slug,
    slugTouched: true,
    category: post.category,
    title: post.title,
    excerpt: post.excerpt,
    dek: post.dek,
    coverImage: post.coverImage || JOURNAL_COVERS[0].src,
    coverAlt: post.coverAlt,
    caption: post.caption,
    authorName: post.authorName,
    authorRole: post.authorRole,
    sourcePrompt: post.sourcePrompt,
    sections: post.sections.map((section) => ({
      slug: section.slug,
      title: section.title,
      minutes: section.minutes,
      paragraphsText: paragraphsToText(section.paragraphs),
      quote: section.quote ?? "",
    })),
  };
}

export function JournalEditor({ post }: { post?: JournalPost }) {
  const router = useRouter();
  const [state, setState] = useState<EditorState>(() => fromPost(post));
  const [mode, setMode] = useState<"topic" | "article">("topic");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generateNotice, setGenerateNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [generating, startGenerate] = useTransition();

  const set = <Key extends keyof EditorState>(key: Key, value: EditorState[Key]) => {
    setState((current) => ({ ...current, [key]: value }));
  };

  const updateSection = (index: number, patch: Partial<SectionDraft>) => {
    setState((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, ...patch } : section,
      ),
    }));
  };

  const payload = (status: "draft" | "published") => {
    const used = new Set<string>();
    return {
      id: post?.id,
      slug: state.slug.trim() || slugifyTitle(state.title),
      status,
      category: state.category,
      title: state.title,
      excerpt: state.excerpt,
      dek: state.dek,
      coverImage: state.coverImage,
      coverAlt: state.coverAlt,
      caption: state.caption,
      authorName: state.authorName,
      authorRole: state.authorRole,
      sourcePrompt: state.sourcePrompt,
      sections: state.sections.map((section, index) => ({
        slug: section.slug || sectionSlug(section.title || `section ${index + 1}`, index, used),
        title: section.title,
        minutes: Number(section.minutes) || 1,
        paragraphs: textToParagraphs(section.paragraphsText),
        quote: section.quote.trim() || undefined,
      })),
    };
  };

  const save = (status: "draft" | "published") => {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const result = await saveJournalPost(payload(status));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice(status === "published" ? "Published." : "Draft saved.");
      if (!post) router.push(`/admin/journal/${result.id}`);
      else router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="border-brand-sky bg-brand-sky-soft rounded-3xl border p-5 sm:p-6">
        <h2 className="font-display text-brand-ink text-xl font-semibold">
          Write with JAIA
        </h2>
        <p className="text-brand-slate mt-2 max-w-2xl text-sm leading-relaxed">
          Paste a topic, or an article you want us to speak from. The draft is
          rewritten in JAIA’s voice. It is not a summary of someone else’s piece,
          and it does not borrow their numbers. Review it before you publish.
        </p>
        <div className="mt-4 flex gap-2">
          {(["topic", "article"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              aria-pressed={mode === item}
              className={`h-10 rounded-full px-4 text-sm font-semibold ${
                mode === item ? "bg-brand-ink text-white" : "bg-white text-brand-ink"
              }`}
            >
              {item === "topic" ? "Topic" : "Paste an article"}
            </button>
          ))}
        </div>
        <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
          {mode === "topic" ? "Topic" : "Article or notes to draw from"}
          <textarea
            value={source}
            onChange={(event) => setSource(event.target.value)}
            rows={8}
            className={fieldClass}
            placeholder={
              mode === "topic"
                ? "How an independent practice should think about adding a new program without adding another vendor."
                : "Paste the article here. JAIA will write an original entry from the idea."
            }
          />
        </label>
        <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
          Angle, optional
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            className={fieldClass}
            placeholder="Emphasize operations and the practice’s existing team. Do not mention pricing."
          />
        </label>
        <button
          type="button"
          disabled={generating}
          onClick={() => {
            setGenerateError(null);
            setGenerateNotice(null);
            startGenerate(async () => {
              const result = await generateJournalDraft({ mode, source, notes });
              if (!result.ok) {
                setGenerateError(result.error);
                return;
              }
              const draft = result.draft;
              setState((current) => ({
                ...current,
                title: draft.title,
                slug: current.slugTouched ? current.slug : draft.slug,
                category: draft.category,
                excerpt: draft.excerpt,
                dek: draft.dek,
                coverAlt: draft.coverAlt || current.coverAlt,
                caption: draft.caption,
                sourcePrompt: draft.sourcePrompt,
                sections: draft.sections.map((section) => ({
                  slug: section.slug,
                  title: section.title,
                  minutes: section.minutes,
                  paragraphsText: paragraphsToText(section.paragraphs),
                  quote: section.quote,
                })),
              }));
              setGenerateNotice("Draft is in the form below. Edit it, then save.");
            });
          }}
          className="bg-brand-ink mt-4 inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-70"
        >
          {generating ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          {generating ? "Writing…" : "Write the entry"}
        </button>
        {generateError ? (
          <p role="alert" className="text-destructive mt-3 text-sm font-medium">
            {generateError}
          </p>
        ) : null}
        {generateNotice ? (
          <p className="text-brand-action mt-3 text-sm font-medium">{generateNotice}</p>
        ) : null}
      </section>

      <section className="border-brand-mist flex flex-col gap-4 rounded-3xl border bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink sm:col-span-2">
            Title
            <input
              value={state.title}
              onChange={(event) => {
                const title = event.target.value;
                setState((current) => ({
                  ...current,
                  title,
                  slug: current.slugTouched ? current.slug : slugifyTitle(title),
                }));
              }}
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Web address
            <input
              value={state.slug}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  slug: event.target.value,
                  slugTouched: true,
                }))
              }
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Category
            <select
              value={state.category}
              onChange={(event) => set("category", event.target.value as JournalCategory)}
              className={fieldClass}
            >
              {JOURNAL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink sm:col-span-2">
            Card summary
            <textarea
              value={state.excerpt}
              onChange={(event) => set("excerpt", event.target.value)}
              rows={3}
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink sm:col-span-2">
            Opening dek
            <textarea
              value={state.dek}
              onChange={(event) => set("dek", event.target.value)}
              rows={3}
              className={fieldClass}
            />
          </label>
        </div>

        <fieldset>
          <legend className="text-brand-ink text-sm font-semibold">Cover</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {JOURNAL_COVERS.map((cover) => {
              const selected = state.coverImage === cover.src;
              return (
                <button
                  key={cover.src}
                  type="button"
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      coverImage: cover.src,
                      coverAlt: cover.alt,
                    }))
                  }
                  aria-pressed={selected}
                  className={`overflow-hidden rounded-2xl border text-left ${
                    selected ? "border-brand-ink" : "border-brand-mist"
                  }`}
                >
                  <span className="relative block aspect-[16/10]">
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </span>
                  <span className="text-brand-ink block px-2 py-2 text-xs font-semibold">
                    {cover.label}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Or image URL
            <input
              value={state.coverImage}
              onChange={(event) => set("coverImage", event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Image description
            <input
              value={state.coverAlt}
              onChange={(event) => set("coverAlt", event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Caption
            <input
              value={state.caption}
              onChange={(event) => set("caption", event.target.value)}
              className={fieldClass}
            />
          </label>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Author
            <input
              value={state.authorName}
              onChange={(event) => set("authorName", event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
            Role
            <input
              value={state.authorRole}
              onChange={(event) => set("authorRole", event.target.value)}
              className={fieldClass}
            />
          </label>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-brand-ink text-xl font-semibold">Sections</h2>
          <button
            type="button"
            className="text-brand-ink inline-flex h-10 items-center gap-1 rounded-full bg-white px-3 text-sm font-semibold"
            onClick={() =>
              setState((current) => ({
                ...current,
                sections: [
                  ...current.sections,
                  {
                    slug: `section-${current.sections.length + 1}`,
                    title: "",
                    minutes: 2,
                    paragraphsText: "",
                    quote: "",
                  },
                ],
              }))
            }
          >
            <Plus className="size-4" />
            Add section
          </button>
        </div>
        {state.sections.map((section, index) => (
          <div
            key={`${section.slug}-${index}`}
            className="border-brand-mist flex flex-col gap-3 rounded-3xl border bg-white p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-brand-slate text-sm font-semibold">Section {index + 1}</p>
              {state.sections.length > 1 ? (
                <button
                  type="button"
                  className="text-brand-slate hover:text-destructive inline-flex items-center gap-1 text-sm"
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      sections: current.sections.filter((_, sectionIndex) => sectionIndex !== index),
                    }))
                  }
                >
                  <Trash2 className="size-4" />
                  Remove
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_6rem]">
              <input
                value={section.title}
                onChange={(event) => updateSection(index, { title: event.target.value })}
                placeholder="Section title"
                className={fieldClass}
              />
              <input
                type="number"
                min={1}
                max={8}
                value={section.minutes}
                onChange={(event) =>
                  updateSection(index, { minutes: Number(event.target.value) })
                }
                aria-label="Minutes"
                className={fieldClass}
              />
            </div>
            <textarea
              value={section.paragraphsText}
              onChange={(event) => updateSection(index, { paragraphsText: event.target.value })}
              rows={8}
              placeholder="Paragraphs, separated by a blank line."
              className={fieldClass}
            />
            <input
              value={section.quote}
              onChange={(event) => updateSection(index, { quote: event.target.value })}
              placeholder="Optional pull quote, in JAIA’s voice"
              className={fieldClass}
            />
          </div>
        ))}
      </section>

      {state.sourcePrompt ? (
        <details className="border-brand-mist rounded-2xl border bg-white px-5 py-4">
          <summary className="text-brand-ink cursor-pointer text-sm font-semibold">
            Source used for the draft
          </summary>
          <pre className="text-brand-slate mt-3 text-sm leading-relaxed whitespace-pre-wrap">
            {state.sourcePrompt}
          </pre>
        </details>
      ) : null}

      {error ? (
        <p role="alert" className="text-destructive text-sm font-medium">
          {error}
        </p>
      ) : null}
      {notice ? <p className="text-brand-action text-sm font-medium">{notice}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => save(post?.status === "published" ? "published" : "draft")}
          className="border-brand-mist text-brand-ink inline-flex h-11 items-center rounded-full border bg-white px-5 text-sm font-semibold disabled:opacity-70"
        >
          {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          {post?.status === "published" ? "Update" : "Save draft"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => save("published")}
          className="bg-brand-ink inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-70"
        >
          {post?.status === "published" ? "Publish changes" : "Publish"}
        </button>
        {post?.status === "published" ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => save("draft")}
            className="text-brand-ink h-11 rounded-full px-4 text-sm font-semibold"
          >
            Unpublish
          </button>
        ) : null}
        {post ? (
          <a
            href={`/journal/${post.slug}?preview=1`}
            target="_blank"
            rel="noreferrer"
            className="text-brand-action inline-flex h-11 items-center text-sm font-semibold"
          >
            Preview
          </a>
        ) : null}
        {post ? (
          <button
            type="button"
            className="text-destructive ml-auto h-11 text-sm font-semibold"
            onClick={() => {
              if (!window.confirm("Delete this journal entry?")) return;
              startTransition(async () => {
                await deleteJournalPost(post.id, post.slug);
              });
            }}
          >
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
