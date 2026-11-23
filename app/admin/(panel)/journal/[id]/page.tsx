import { notFound } from "next/navigation";

import { JournalEditor } from "@/components/admin/journal-editor";
import { getJournalPostAdmin } from "@/lib/journal/queries";

export const maxDuration = 60;

export default async function EditJournalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getJournalPostAdmin(id);
  if (!post) notFound();

  return (
    <div>
      <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
        Edit entry
      </h2>
      <div className="mt-6">
        <JournalEditor post={post} />
      </div>
    </div>
  );
}
