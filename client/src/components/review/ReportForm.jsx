"use client";

import { useActionState, useState } from "react";
import { REPORT_REASONS } from "@/lib/validation/review";

export default function ReportForm({ action }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});

  if (state.done) return <p role="status" className="text-xs text-gray-500">Thanks, our team will take a look.</p>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-xs text-gray-500 hover:text-red-600 hover:underline">
        Report
      </button>
    );
  }
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor="reason">Why are you reporting this review?</label>
      <select id="reason" name="reason" defaultValue="" className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs">
        <option value="" disabled>Why are you reporting it?</option>
        {Object.entries(REPORT_REASONS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
        {pending ? "Sending…" : "Send report"}
      </button>
      <button type="button" onClick={() => setOpen(false)} className="text-xs text-gray-500 hover:underline">Cancel</button>
      {state.error && <p className="w-full text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
