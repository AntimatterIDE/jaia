import { z } from "zod";

export const JOURNAL_CATEGORIES = [
  "Practice growth",
  "Clinical programs",
  "Operations",
  "Partnerships",
  "Perspective",
] as const;

export type JournalCategory = (typeof JOURNAL_CATEGORIES)[number];

export const JOURNAL_COVERS = [
  {
    src: "/images/hero-practice-clinician.jpg",
    label: "Practice",
    alt: "A clinician in an independent practice",
  },
  {
    src: "/images/about-team-collaboration.jpg",
    label: "Team",
    alt: "People working together around a table",
  },
  {
    src: "/images/care-management-coordinator.jpg",
    label: "Care management",
    alt: "A care coordinator at a desk",
  },
  {
    src: "/images/billing-rcm-workspace.jpg",
    label: "Operations",
    alt: "A billing workspace in a medical office",
  },
  {
    src: "/images/hrv-assessment-clinic.jpg",
    label: "Diagnostics",
    alt: "Diagnostic equipment in a clinic room",
  },
  {
    src: "/images/iv-therapy-suite.jpg",
    label: "Therapy",
    alt: "An infusion chair in a treatment suite",
  },
  {
    src: "/images/lab-modern-interior.jpg",
    label: "Laboratory",
    alt: "A modern laboratory interior",
  },
  {
    src: "/images/case-novo-wellness.jpg",
    label: "Clinic",
    alt: "The exterior of a wellness clinic",
  },
] as const;

export type JournalSection = {
  slug: string;
  title: string;
  minutes: number;
  paragraphs: string[];
  quote?: string;
};

export type JournalPost = {
  id: string;
  slug: string;
  status: "draft" | "published";
  category: JournalCategory;
  title: string;
  excerpt: string;
  dek: string;
  sections: JournalSection[];
  coverImage: string;
  coverAlt: string;
  caption: string;
  authorName: string;
  authorRole: string;
  publishedAt: string | null;
  sourcePrompt: string;
  createdAt: string;
  updatedAt: string;
};

const sectionSchema = z.object({
  slug: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  minutes: z.number().int().min(1).max(8),
  paragraphs: z.array(z.string().trim().min(1).max(2500)).min(1).max(6),
  quote: z.string().trim().max(500).optional(),
});

export const journalPostInputSchema = z.object({
  id: z.uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  status: z.enum(["draft", "published"]),
  category: z.enum(JOURNAL_CATEGORIES),
  title: z.string().trim().min(1).max(160),
  excerpt: z.string().trim().min(1).max(360),
  dek: z.string().trim().min(1).max(500),
  coverImage: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (value) => value.startsWith("/images/") || value.startsWith("https://"),
      "Use a site image or an https URL.",
    ),
  coverAlt: z.string().trim().min(1).max(220),
  caption: z.string().trim().max(280),
  authorName: z.string().trim().min(1).max(80),
  authorRole: z.string().trim().min(1).max(80),
  sourcePrompt: z.string().max(20000),
  sections: z.array(sectionSchema).min(1).max(8),
});

export type JournalPostInput = z.infer<typeof journalPostInputSchema>;

export const journalGenerateSchema = z.object({
  mode: z.enum(["topic", "article"]),
  source: z.string().trim().min(2).max(12000),
  notes: z.string().trim().max(1500),
});

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
  return base || "journal-entry";
}

export function sectionSlug(title: string, index: number, used: Set<string>): string {
  const base = slugifyTitle(title) || `section-${index + 1}`;
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

export function journalReadMinutes(sections: readonly { minutes: number }[]): number {
  return sections.reduce((sum, section) => sum + (section.minutes || 0), 0);
}

export function formatJournalDate(iso: string | null, style: "long" | "short" = "long"): string {
  if (!iso) return "Draft";
  return new Intl.DateTimeFormat("en-US", {
    month: style === "long" ? "long" : "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  }).format(new Date(iso));
}

export function paragraphsToText(paragraphs: readonly string[]): string {
  return paragraphs.join("\n\n");
}

export function textToParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function parseSections(value: unknown): JournalSection[] {
  const parsed = z.array(sectionSchema).safeParse(value);
  if (!parsed.success) return [];
  return parsed.data.flatMap((section) => {
    const quote = section.quote?.trim();
    return [{ ...section, quote: quote ? quote : undefined }];
  });
}

export function isJournalCategory(value: string): value is JournalCategory {
  return (JOURNAL_CATEGORIES as readonly string[]).includes(value);
}
