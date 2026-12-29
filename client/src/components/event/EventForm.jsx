"use client";

import { useActionState } from "react";

const inputClass = (error) =>
  `w-full rounded-lg border bg-white px-3.5 py-2.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-gray-300 focus:border-brand focus:ring-brand/20"
  }`;

function Field({ label, name, error, hint, optional, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label} {optional && <span className="font-normal text-gray-500">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
}

export default function EventForm({ action, categories, towns, initialValues, submitLabel, pendingLabel, businessApproved }) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const v = state.values ?? initialValues;
  const a11y = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  return (
    <form action={formAction} noValidate className="space-y-5" key={JSON.stringify(v)}>
      {state.saved && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">Changes saved.</div>
      )}
      {state.formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.formError}</div>
      )}

      <Field label="Event name" name="title" error={errors.title}>
        <input id="title" name="title" defaultValue={v.title} maxLength={120} placeholder="e.g. New Year Live Concert" className={inputClass(errors.title)} {...a11y("title")} />
      </Field>

      <Field label="Category" name="categoryId" error={errors.categoryId}>
        <select id="categoryId" name="categoryId" defaultValue={v.categoryId ?? ""} className={inputClass(errors.categoryId)} {...a11y("categoryId")}>
          <option value="" disabled>Choose a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Description" name="description" error={errors.description} hint="Who's performing or speaking, what to expect, dress code, age limits.">
        <textarea id="description" name="description" rows={6} maxLength={4000} defaultValue={v.description} className={inputClass(errors.description)} {...a11y("description")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Starts" name="startsAt" error={errors.startsAt} hint="Kenya time (EAT)">
          <input id="startsAt" name="startsAt" type="datetime-local" defaultValue={v.startsAt} className={inputClass(errors.startsAt)} {...a11y("startsAt")} />
        </Field>
        <Field label="Ends" name="endsAt" error={errors.endsAt} optional>
          <input id="endsAt" name="endsAt" type="datetime-local" defaultValue={v.endsAt} className={inputClass(errors.endsAt)} {...a11y("endsAt")} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Venue" name="venueName" error={errors.venueName}>
          <input id="venueName" name="venueName" defaultValue={v.venueName} maxLength={120} placeholder="e.g. Mariakani Social Hall" className={inputClass(errors.venueName)} {...a11y("venueName")} />
        </Field>
        <Field label="Town" name="townId" error={errors.townId}>
          <select id="townId" name="townId" defaultValue={v.townId ?? (towns.length === 1 ? towns[0].id : "")} className={inputClass(errors.townId)} {...a11y("townId")}>
            <option value="" disabled>Choose a town…</option>
            {towns.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Venue address or directions" name="venueAddress" error={errors.venueAddress} optional>
        <input id="venueAddress" name="venueAddress" defaultValue={v.venueAddress} maxLength={200} placeholder="e.g. Behind the market, opposite KCB" className={inputClass(errors.venueAddress)} {...a11y("venueAddress")} />
      </Field>

      <Field
        label="Status"
        name="status"
        error={errors.status}
        hint={businessApproved ? undefined : "Published events appear once your business is approved."}
      >
        <select id="status" name="status" defaultValue={v.status ?? "DRAFT"} className={inputClass(errors.status)} {...a11y("status")}>
          <option value="DRAFT">Draft: only you can see it</option>
          <option value="PUBLISHED">Published: visible to everyone</option>
          <option value="CANCELLED">Cancelled: still visible, marked cancelled</option>
          <option value="COMPLETED">Completed: the event is over</option>
        </select>
      </Field>

      <button type="submit" disabled={pending} className="w-full rounded-lg bg-brand py-3 font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
