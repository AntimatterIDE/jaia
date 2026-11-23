import { JournalEditor } from "@/components/admin/journal-editor";

export const maxDuration = 60;

export default function NewJournalPage() {
  return (
    <div>
      <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
        New journal entry
      </h2>
      <div className="mt-6">
        <JournalEditor />
      </div>
    </div>
  );
}
