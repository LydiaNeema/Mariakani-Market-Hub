"use client";

import { useActionState } from "react";
import { createBusiness } from "@/app/business/new/actions";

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

// Used for both creating and editing. For editing, the page passes its own
// action plus the business's current details as initialValues.
export default function BusinessForm({
  towns,
  categories,
  action = createBusiness,
  initialValues = {},
  submitLabel = "Submit for review",
  pendingLabel = "Submitting…",
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const v = state.values ?? initialValues;

  // Error props for an input: red border + screen-reader link to the message.
  const a11y = (name) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  return (
    // key forces React to refill the fields with the values the server sent back
    <form action={formAction} noValidate className="space-y-5" key={JSON.stringify(v)}>
      {state.saved && (
  <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
    Changes saved.
  </div>
)}
      {state.formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.formError}
        </div>
      )}

      <Field label="Business name" name="name" error={errors.name}>
        <input id="name" name="name" defaultValue={v.name} maxLength={80} className={inputClass(errors.name)} {...a11y("name")} />
      </Field>

      <Field label="Category" name="categoryId" error={errors.categoryId}>
        <select id="categoryId" name="categoryId" defaultValue={v.categoryId ?? ""} className={inputClass(errors.categoryId)} {...a11y("categoryId")}>
          <option value="" disabled>Choose a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Description" name="description" error={errors.description} hint="What do you sell or offer? What makes you different? (20–1,000 characters)">
        <textarea id="description" name="description" rows={5} maxLength={1000} defaultValue={v.description} className={inputClass(errors.description)} {...a11y("description")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Town" name="townId" error={errors.townId}>
          <select id="townId" name="townId" defaultValue={v.townId ?? (towns.length === 1 ? towns[0].id : "")} className={inputClass(errors.townId)} {...a11y("townId")}>
            <option value="" disabled>Choose a town…</option>
            {towns.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Street or landmark" name="address" error={errors.address} optional>
          <input id="address" name="address" defaultValue={v.address} placeholder="e.g. Opposite Mariakani stage" maxLength={200} className={inputClass(errors.address)} {...a11y("address")} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone" name="phone" error={errors.phone}>
          <input id="phone" name="phone" type="tel" defaultValue={v.phone} placeholder="0712 345 678" className={inputClass(errors.phone)} {...a11y("phone")} />
        </Field>
        <Field label="WhatsApp" name="whatsapp" error={errors.whatsapp} optional hint="Leave empty to use your phone number.">
          <input id="whatsapp" name="whatsapp" type="tel" defaultValue={v.whatsapp} placeholder="0712 345 678" className={inputClass(errors.whatsapp)} {...a11y("whatsapp")} />
        </Field>
      </div>

      <Field label="Business email" name="email" error={errors.email} optional>
        <input id="email" name="email" type="email" defaultValue={v.email} className={inputClass(errors.email)} {...a11y("email")} />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand py-3 font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
       {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}