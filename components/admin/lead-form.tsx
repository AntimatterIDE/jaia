"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { deleteLead, updateLead } from "@/app/admin/(panel)/leads/actions";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  type Lead,
  type LeadStatus,
} from "@/lib/leads";

export function LeadForm({ lead }: { lead: Lead }) {
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="border-brand-mist mt-8 flex flex-col gap-4 rounded-2xl border bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage(null);
        setError(null);
        startTransition(async () => {
          const result = await updateLead(lead.id, { status, notes });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setMessage("Saved.");
        });
      }}
    >
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
        Status
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as LeadStatus)}
          className="border-brand-mist h-11 rounded-xl border bg-white px-3 text-base font-normal"
        >
          {LEAD_STATUSES.map((item) => (
            <option key={item} value={item}>
              {LEAD_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-brand-ink">
        Internal notes
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={5}
          className="border-brand-mist rounded-xl border bg-white px-3 py-2 text-base font-normal"
        />
      </label>
      {error ? (
        <p role="alert" className="text-destructive text-sm font-medium">
          {error}
        </p>
      ) : null}
      {message ? <p className="text-brand-action text-sm font-medium">{message}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-brand-ink inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-white disabled:opacity-70"
        >
          {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          Save lead
        </button>
        <button
          type="button"
          className="text-destructive h-11 rounded-full px-4 text-sm font-semibold"
          onClick={() => {
            if (!window.confirm("Delete this lead? This cannot be undone.")) return;
            startTransition(async () => {
              await deleteLead(lead.id);
            });
          }}
        >
          Delete
        </button>
      </div>
    </form>
  );
}
