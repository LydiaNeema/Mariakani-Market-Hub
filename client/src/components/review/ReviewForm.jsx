"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";

const LABELS = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very good", 5: "Excellent" };

// The fields are rebuilt (key=...) from what the server sends back after each
// submit, so a rejected review keeps the stars and text the person entered.
function Fields({ values, errors }) {
  const [rating, setRating] = useState(Number(values.rating) || 0);
  const [hover, setHover] = useState(0);
  const shown = hover || rating;

  return (
    <>
      {/* Stars are real radio buttons: they work with a keyboard and screen readers. */}
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-gray-800">Your rating</legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} defaultChecked={rating === n} onChange={() => setRating(n)} className="peer sr-only" aria-label={`${n} star${n > 1 ? "s" : ""}: ${LABELS[n]}`} />
              <Star className={`h-8 w-8 rounded transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand ${n <= shown ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} aria-hidden="true" />
            </label>
          ))}
          <span className="ml-2 text-sm text-gray-600" aria-hidden="true">{LABELS[shown] ?? ""}</span>
        </div>
        {errors.rating && <p className="mt-1.5 text-sm text-red-600">{errors.rating}</p>}
      </fieldset>

      <div>
        <label htmlFor="review-body" className="mb-1.5 block text-sm font-medium text-gray-800">
          Your review <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <textarea
          id="review-body"
          name="body"
          rows={4}
          maxLength={1000}
          defaultValue={values.body}
          placeholder="What was good? What could be better? Be honest and fair."
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${errors.body ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:border-brand focus:ring-brand/20"}`}
          aria-invalid={errors.body ? true : undefined}
        />
        {errors.body && <p className="mt-1.5 text-sm text-red-600">{errors.body}</p>}
      </div>
    </>
  );
}

export default function ReviewForm({ action, initialValues = {}, isEdit = false }) {
  const [state, formAction, pending] = useActionState(action, {});
  const values = state.values ?? initialValues;

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.saved && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Thank you! Your review has been saved.
        </div>
      )}
      {state.formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.formError}</div>
      )}

      <Fields key={JSON.stringify(values) + JSON.stringify(state.errors ?? {})} values={values} errors={state.errors ?? {}} />

      <button type="submit" disabled={pending} className="rounded-lg bg-brand px-5 py-2.5 font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
        {pending ? "Saving…" : isEdit || state.saved ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
