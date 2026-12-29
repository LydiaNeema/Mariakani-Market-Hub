"use client";

import { useActionState, useEffect, useState } from "react";

export default function ReplyForm({ action, existingReply }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});

  // Close the form only after a successful save, so errors stay visible.
  useEffect(() => {
    if (state.saved) setOpen(false);
  }, [state]);

  if (!open) {
    return (
      <span className="mt-2 inline-flex items-center gap-3">
        {state.saved && <span role="status" className="text-sm text-green-700">Reply posted.</span>}
        <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-brand hover:underline">
          {existingReply || state.saved ? "Edit your reply" : "Reply as the business"}
        </button>
      </span>
    );
  }
  return (
    <form action={formAction} className="mt-3 w-full space-y-2">
      <label className="sr-only" htmlFor="reply">Your reply</label>
      <textarea id="reply" name="reply" rows={3} maxLength={1000} defaultValue={state.value ?? existingReply ?? ""} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Posting…" : "Post reply"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-gray-600 hover:underline">Cancel</button>
      </div>
    </form>
  );
}
