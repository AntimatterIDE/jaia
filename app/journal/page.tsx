import type { Metadata } from "next";

import { JournalIndex, type JournalCard } from "@/components/journal/journal-index";
import {
  formatJournalDate,
  journalReadMinutes,
} from "@/lib/journal/model";
import { getPublishedJournalPosts } from "@/lib/journal/queries";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Notes from JAIA Health on practice growth, programs, and operations for independent practices.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const posts = await getPublishedJournalPosts();
  const cards: JournalCard[] = posts.map((post) => ({
    slug: post.slug,
    category: post.category,
    title: post.title,
    excerpt: post.excerpt,
    date: formatJournalDate(post.publishedAt, "short"),
    readTime: `${Math.max(journalReadMinutes(post.sections), 1)} min read`,
    image: post.coverImage,
    alt: post.coverAlt,
  }));

  return <JournalIndex posts={cards} />;
}
