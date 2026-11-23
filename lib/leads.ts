import { getService } from "@/content/services";
import type { InquiryInput } from "@/lib/inquiry";
import { createServiceClient } from "@/lib/supabase/admin";

export const LEAD_STATUSES = ["new", "in_review", "contacted", "closed"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  in_review: "In review",
  contacted: "Contacted",
  closed: "Closed",
};

export type Lead = {
  id: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  organization: string;
  role: string;
  service: string | null;
  message: string;
  source: "contact" | "chat";
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

type LeadRow = {
  id: string;
  first_name: string;
  last_name: string;
  work_email: string;
  organization: string;
  role: string;
  service: string | null;
  message: string;
  source: "contact" | "chat";
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
};

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export function leadServiceLabel(slug: string | null): string {
  if (!slug) return "Not specified";
  return getService(slug)?.shortName ?? slug;
}

export function formatLeadWhen(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(iso));
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    workEmail: row.work_email,
    organization: row.organization,
    role: row.role,
    service: row.service,
    message: row.message,
    source: row.source,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /does not exist|schema cache/i.test(error.message ?? "")
  );
}

export async function insertLead(
  input: InquiryInput,
  source: "contact" | "chat",
): Promise<{ ok: true } | { ok: false; missingTable: boolean }> {
  const supabase = createServiceClient();
  const { error } = await supabase.from("leads").insert({
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    work_email: input.workEmail.trim(),
    organization: input.organization.trim(),
    role: input.role.trim(),
    service: input.service.trim() || null,
    message: input.message.trim(),
    source,
  });

  if (error) {
    console.error("lead insert failed", error.code);
    return { ok: false, missingTable: missingTable(error) };
  }
  return { ok: true };
}

export async function listLeads(status?: LeadStatus): Promise<{
  leads: Lead[];
  error: string | null;
}> {
  const supabase = createServiceClient();
  let query = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    console.error("lead list failed", error.code);
    return {
      leads: [],
      error: missingTable(error)
        ? "The leads table is missing. Run supabase/schema.sql in the Supabase SQL editor."
        : "Leads could not be loaded.",
    };
  }
  return { leads: ((data ?? []) as LeadRow[]).map(toLead), error: null };
}

export async function getLead(id: string): Promise<Lead | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return toLead(data as LeadRow);
}

export async function countLeadsByStatus(): Promise<Record<LeadStatus, number> | null> {
  const supabase = createServiceClient();
  const counts = {
    new: 0,
    in_review: 0,
    contacted: 0,
    closed: 0,
  } satisfies Record<LeadStatus, number>;

  for (const status of LEAD_STATUSES) {
    const { count, error } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", status);
    if (error) return null;
    counts[status] = count ?? 0;
  }

  return counts;
}
