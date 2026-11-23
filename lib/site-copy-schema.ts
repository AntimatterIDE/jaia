import { z } from "zod";

import {
  aboutPage,
  aboutStory,
  approach,
  contactPage,
  faq,
  finalCta,
  outcomes,
  servicesIntro,
} from "@/content/site";
import { socialProof, testimonials } from "@/content/testimonials";

const line = (max: number) => z.string().trim().min(1).max(max);
const paragraph = (max: number) => z.string().trim().min(1).max(max);

const outcomeItem = z.object({
  title: line(80),
  body: paragraph(400),
});

const approachStep = z.object({
  title: line(80),
  body: paragraph(500),
});

const faqItem = z.object({
  question: line(240),
  answer: paragraph(1600),
});

const testimonial = z.object({
  quote: paragraph(900),
  name: line(120),
  title: line(120),
  organization: line(160),
  initials: line(6),
});

export const siteCopySchemas = {
  servicesIntro: z.object({
    eyebrow: line(120),
    heading: line(180),
    body: paragraph(600),
  }),
  aboutStory: z.object({
    eyebrow: line(120),
    heading: line(180),
    body: paragraph(900),
  }),
  outcomes: z.object({
    eyebrow: line(160),
    heading: line(180),
    items: z.array(outcomeItem).length(3),
  }),
  approach: z.object({
    eyebrow: line(160),
    heading: line(180),
    steps: z.array(approachStep).length(4),
  }),
  faq: z.object({
    eyebrow: line(80),
    heading: line(180),
    items: z.array(faqItem).min(1).max(12),
  }),
  finalCta: z.object({
    heading: line(180),
    body: paragraph(500),
  }),
  aboutPage: z.object({
    eyebrow: line(120),
    heading: line(180),
    intro: paragraph(800),
    heroBody: paragraph(800),
    modelHeading: line(180),
    modelBody: paragraph(800),
    modelContinue: paragraph(800),
  }),
  contactPage: z.object({
    eyebrow: line(80),
    heading: line(180),
    intro: paragraph(800),
    phiNotice: paragraph(400),
  }),
  socialProof: z.object({
    eyebrow: line(80),
    heading: line(180),
    body: paragraph(600),
  }),
  testimonials: z.array(testimonial).min(1).max(12),
} as const;

export const siteCopyKeys = [
  "servicesIntro",
  "aboutStory",
  "outcomes",
  "approach",
  "faq",
  "finalCta",
  "aboutPage",
  "contactPage",
  "socialProof",
  "testimonials",
] as const;

export type SiteCopyKey = (typeof siteCopyKeys)[number];

export type SiteCopy = {
  [Key in SiteCopyKey]: z.infer<(typeof siteCopySchemas)[Key]>;
};

export function isSiteCopyKey(value: string): value is SiteCopyKey {
  return (siteCopyKeys as readonly string[]).includes(value);
}

export function defaultSiteCopy(): SiteCopy {
  return {
    servicesIntro: {
      eyebrow: servicesIntro.eyebrow,
      heading: servicesIntro.heading,
      body: servicesIntro.body,
    },
    aboutStory: {
      eyebrow: aboutStory.eyebrow,
      heading: aboutStory.heading,
      body: aboutStory.body,
    },
    outcomes: {
      eyebrow: outcomes.eyebrow,
      heading: outcomes.heading,
      items: outcomes.items.map((item) => ({
        title: item.title,
        body: item.body,
      })),
    },
    approach: {
      eyebrow: approach.eyebrow,
      heading: approach.heading,
      steps: approach.steps.map((step) => ({
        title: step.title,
        body: step.body,
      })),
    },
    faq: {
      eyebrow: faq.eyebrow,
      heading: faq.heading,
      items: faq.items.map((item) => ({
        question: item.question,
        answer: item.answer,
      })),
    },
    finalCta: {
      heading: finalCta.heading,
      body: finalCta.body,
    },
    aboutPage: {
      eyebrow: aboutPage.eyebrow,
      heading: aboutPage.heading,
      intro: aboutPage.intro,
      heroBody: aboutPage.heroBody,
      modelHeading: aboutPage.modelHeading,
      modelBody: aboutPage.modelBody,
      modelContinue: aboutPage.modelContinue,
    },
    contactPage: {
      eyebrow: contactPage.eyebrow,
      heading: contactPage.heading,
      intro: contactPage.intro,
      phiNotice: contactPage.phiNotice,
    },
    socialProof: {
      eyebrow: socialProof.eyebrow,
      heading: socialProof.heading,
      body: socialProof.body,
    },
    testimonials: testimonials.map((item) => ({
      quote: item.quote,
      name: item.name,
      title: item.title,
      organization: item.organization,
      initials: item.initials,
    })),
  };
}

export function applySiteCopy(
  defaults: SiteCopy,
  rows: readonly { key: string; data: unknown }[],
): SiteCopy {
  const next = structuredClone(defaults);
  for (const row of rows) {
    if (!isSiteCopyKey(row.key)) continue;
    const parsed = siteCopySchemas[row.key].safeParse(row.data);
    if (parsed.success) {
      next[row.key] = parsed.data as never;
    }
  }
  return next;
}

export function initialsFromName(name: string): string {
  const parts = name
    .replace(/\./g, "")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter((part) => part && part.toLowerCase() !== "dr");
  if (parts.length === 0) return "JA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
