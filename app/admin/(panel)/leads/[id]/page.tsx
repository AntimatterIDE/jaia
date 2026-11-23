import Link from "next/link";
import { notFound } from "next/navigation";

import { LeadForm } from "@/components/admin/lead-form";
import { formatLeadWhen, getLead, leadServiceLabel } from "@/lib/leads";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();

  return (
    <div>
      <Link href="/admin/leads" className="text-brand-action text-sm font-semibold">
        All leads
      </Link>
      <h2 className="font-display text-brand-ink mt-3 text-3xl font-semibold tracking-tight">
        {lead.firstName} {lead.lastName}
      </h2>
      <dl className="text-brand-slate mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-brand-ink font-semibold">Email</dt>
          <dd>
            <a className="text-brand-action" href={`mailto:${lead.workEmail}`}>
              {lead.workEmail}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-brand-ink font-semibold">Organization</dt>
          <dd>{lead.organization}</dd>
        </div>
        <div>
          <dt className="text-brand-ink font-semibold">Role</dt>
          <dd>{lead.role}</dd>
        </div>
        <div>
          <dt className="text-brand-ink font-semibold">Service</dt>
          <dd>{leadServiceLabel(lead.service)}</dd>
        </div>
        <div>
          <dt className="text-brand-ink font-semibold">Source</dt>
          <dd>{lead.source === "chat" ? "On-site chat" : "Contact form"}</dd>
        </div>
        <div>
          <dt className="text-brand-ink font-semibold">Received</dt>
          <dd>{formatLeadWhen(lead.createdAt)}</dd>
        </div>
      </dl>
      <div className="border-brand-mist mt-6 rounded-2xl border bg-white p-5">
        <h3 className="text-brand-ink text-sm font-semibold">Message</h3>
        <p className="text-brand-slate mt-2 text-sm leading-relaxed whitespace-pre-wrap">
          {lead.message}
        </p>
      </div>
      <LeadForm lead={lead} />
    </div>
  );
}
