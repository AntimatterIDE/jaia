"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { isLeadStatus, type LeadStatus } from "@/lib/leads";
import { createServiceClient } from "@/lib/supabase/admin";

export type LeadActionResult = { ok: true } | { ok: false; error: string };

export async function updateLead(
  id: string,
  input: { status: string; notes: string },
): Promise<LeadActionResult> {
  await requireAdmin();
  if (!isLeadStatus(input.status)) {
    return { ok: false, error: "Choose a status from the list." };
  }
  if (input.notes.length > 4000) {
    return { ok: false, error: "Notes need to stay under 4,000 characters." };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("leads")
    .update({
      status: input.status satisfies LeadStatus,
      notes: input.notes.trim(),
    })
    .eq("id", id);

  if (error) {
    console.error("lead update failed", error.code);
    return { ok: false, error: "The lead could not be updated." };
  }

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);
  return { ok: true };
}

export async function deleteLead(id: string) {
  await requireAdmin();
  const supabase = createServiceClient();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) console.error("lead delete failed", error.code);
  revalidatePath("/admin/leads");
  redirect("/admin/leads");
}
