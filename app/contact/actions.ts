"use server";

/**
 * Stores a business inquiry in Supabase. The form stays honest when the
 * database is not configured or the write fails.
 */
import { insertLead } from "@/lib/leads";
import {
  validateInquiry,
  type InquiryInput,
  type InquiryResult,
} from "@/lib/inquiry";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function submitInquiry(
  input: InquiryInput,
): Promise<InquiryResult> {
  if (input.company) return { ok: true };

  const fieldErrors = validateInquiry(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, reason: "invalid", fieldErrors };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, reason: "not_configured" };
  }

  const source = input.source === "chat" ? "chat" : "contact";
  const result = await insertLead(input, source);
  if (!result.ok) return { ok: false, reason: "unavailable" };
  return { ok: true };
}
