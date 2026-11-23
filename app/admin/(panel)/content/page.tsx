import { ContentEditor } from "@/components/admin/content-editor";
import { getSiteCopy } from "@/lib/site-copy";

export default async function SiteContentPage() {
  const copy = await getSiteCopy();
  return (
    <div>
      <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
        Site content
      </h2>
      <div className="mt-6">
        <ContentEditor initial={copy} />
      </div>
    </div>
  );
}
