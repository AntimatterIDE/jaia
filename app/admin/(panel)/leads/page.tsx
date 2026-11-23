import Link from "next/link";

import {
  formatLeadWhen,
  isLeadStatus,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  leadServiceLabel,
  listLeads,
} from "@/lib/leads";
import { cn } from "@/lib/utils";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const query = await searchParams;
  const status = query.status && isLeadStatus(query.status) ? query.status : undefined;
  const { leads, error } = await listLeads(status);

  return (
    <div>
      <h2 className="font-display text-brand-ink text-3xl font-semibold tracking-tight">
        Leads
      </h2>
      <p className="text-brand-slate mt-2 text-sm">
        Business inquiries from the contact page and the on-site chat.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Filter href="/admin/leads" current={!status} label="All" />
        {LEAD_STATUSES.map((item) => (
          <Filter
            key={item}
            href={`/admin/leads?status=${item}`}
            current={status === item}
            label={LEAD_STATUS_LABELS[item]}
          />
        ))}
      </div>
      {error ? (
        <p className="border-brand-sky bg-brand-sky-soft text-brand-ink mt-6 rounded-2xl border px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}
      {leads.length === 0 && !error ? (
        <p className="border-brand-mist text-brand-slate mt-6 rounded-3xl border bg-white px-5 py-10 text-sm">
          No inquiries in this view yet.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {leads.map((lead) => (
            <li key={lead.id}>
              <Link
                href={`/admin/leads/${lead.id}`}
                className="border-brand-mist hover:border-brand-sky block rounded-2xl border bg-white px-4 py-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-brand-ink font-semibold">
                    {lead.firstName} {lead.lastName}
                  </p>
                  <p className="text-brand-slate text-xs">{formatLeadWhen(lead.createdAt)}</p>
                </div>
                <p className="text-brand-slate mt-1 text-sm">
                  {lead.organization} · {lead.role}
                </p>
                <p className="text-brand-ink mt-2 text-sm">
                  {LEAD_STATUS_LABELS[lead.status]} · {lead.source === "chat" ? "Chat" : "Contact form"} ·{" "}
                  {leadServiceLabel(lead.service)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Filter({
  href,
  label,
  current,
}: {
  href: string;
  label: string;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm font-semibold",
        current ? "bg-brand-ink text-white" : "bg-white text-brand-slate",
      )}
    >
      {label}
    </Link>
  );
}
