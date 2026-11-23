import Link from "next/link";

import { formatJournalDate } from "@/lib/journal/model";
import { listJournalPostsAdmin } from "@/lib/journal/queries";

export default async function JournalAdminPage() {
  const { posts, error } = await listJournalPostsAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
            Journal
          </h2>
          <p className="text-brand-slate mt-2 max-w-xl text-sm leading-relaxed">
            Drafts stay off the public site. Publish when the entry sounds like JAIA.
          </p>
        </div>
        <Link
          href="/admin/journal/new"
          className="bg-brand-ink inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white"
        >
          New entry
        </Link>
      </div>
      {error ? (
        <p className="border-brand-sky bg-brand-sky-soft text-brand-ink mt-6 rounded-2xl border px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}
      {posts.length === 0 && !error ? (
        <p className="border-brand-mist text-brand-slate mt-6 rounded-3xl border bg-white px-5 py-10 text-sm">
          No entries yet. Start with a topic or a pasted article.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/admin/journal/${post.id}`}
                className="border-brand-mist hover:border-brand-sky block rounded-2xl border bg-white px-4 py-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-brand-ink font-semibold">{post.title}</p>
                  <p className="text-brand-slate text-xs">
                    {post.status === "published" ? "Published" : "Draft"} ·{" "}
                    {formatJournalDate(post.updatedAt, "short")}
                  </p>
                </div>
                <p className="text-brand-slate mt-1 text-sm">{post.category}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
