import Link from "next/link";

import { countLeadsByStatus } from "@/lib/leads";
import { listJournalPostsAdmin } from "@/lib/journal/queries";

export default async function AdminHomePage() {
  const [counts, journal] = await Promise.all([
    countLeadsByStatus(),
    listJournalPostsAdmin(),
  ]);
  const drafts = journal.posts.filter((post) => post.status === "draft").length;
  const published = journal.posts.filter((post) => post.status === "published").length;

  const cards = [
    {
      href: "/admin/leads?status=new",
      label: "New leads",
      value: counts ? String(counts.new) : "—",
    },
    {
      href: "/admin/leads",
      label: "Leads in view",
      value: counts
        ? String(counts.new + counts.in_review + counts.contacted + counts.closed)
        : "—",
    },
    { href: "/admin/journal", label: "Journal drafts", value: String(drafts) },
    { href: "/journal", label: "Published entries", value: String(published) },
  ];

  return (
    <div>
      <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
        Overview
      </h2>
      <p className="text-brand-slate mt-2 max-w-2xl text-sm leading-relaxed">
        Inquiries from the contact form and the on-site chat land in Leads.
        Journal drafts stay private until you publish them.
      </p>
      {journal.error ? (
        <p className="border-brand-sky bg-brand-sky-soft text-brand-ink mt-6 rounded-2xl border px-4 py-3 text-sm">
          {journal.error}
        </p>
      ) : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={card.href}
              className="border-brand-mist hover:border-brand-sky block rounded-3xl border bg-white p-5"
            >
              <p className="text-brand-slate text-sm">{card.label}</p>
              <p className="font-display text-brand-ink mt-2 text-4xl font-semibold tabular-nums">
                {card.value}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
