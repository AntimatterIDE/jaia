import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JournalArticle } from "@/components/journal/journal-article";
import { requireAdmin } from "@/lib/auth";
import {
  getJournalPostBySlugAdmin,
  getPublishedJournalPost,
} from "@/lib/journal/queries";

type JournalRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateMetadata({
  params,
}: JournalRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedJournalPost(slug);
  if (!post) return { title: "Journal" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: post.coverImage
      ? { images: [{ url: post.coverImage, alt: post.coverAlt }] }
      : undefined,
  };
}

export default async function JournalEntryPage({
  params,
  searchParams,
}: JournalRouteProps) {
  const { slug } = await params;
  const query = await searchParams;

  if (query.preview === "1") {
    await requireAdmin();
    const post = await getJournalPostBySlugAdmin(slug);
    if (!post) notFound();
    return <JournalArticle post={post} preview={post.status !== "published"} />;
  }

  const post = await getPublishedJournalPost(slug);
  if (!post) notFound();
  return <JournalArticle post={post} />;
}
