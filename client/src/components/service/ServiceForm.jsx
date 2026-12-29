"use client";

import { useActionState } from "react";
import { PRICE_NOTES } from "@/lib/validation/service";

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

export default function ServiceForm({ action, categories, initialValues, submitLabel, pendingLabel, businessApproved }) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const v = state.values ?? initialValues;
  const a11y = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  return (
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

      <Field label="Service name" name="name" error={errors.name}>
        <input id="name" name="name" defaultValue={v.name} maxLength={100} placeholder="e.g. Box braids, Wedding photography" className={inputClass(errors.name)} {...a11y("name")} />
      </Field>

      <Field label="Category" name="categoryId" error={errors.categoryId}>
        <select id="categoryId" name="categoryId" defaultValue={v.categoryId ?? ""} className={inputClass(errors.categoryId)} {...a11y("categoryId")}>
          <option value="" disabled>Choose a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Description" name="description" error={errors.description} hint="What's included, how long it takes, where you work (your place or the customer's).">
        <textarea id="description" name="description" rows={5} maxLength={2000} defaultValue={v.description} className={inputClass(errors.description)} {...a11y("description")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Price (KES)" name="price" error={errors.price} optional hint="Leave empty to show “Ask for a quote”.">
          <input id="price" name="price" inputMode="decimal" defaultValue={v.price} placeholder="1,500" className={inputClass(errors.price)} {...a11y("price")} />
        </Field>
        <Field label="Price type" name="priceNote" error={errors.priceNote}>
          <select id="priceNote" name="priceNote" defaultValue={v.priceNote ?? ""} className={inputClass(errors.priceNote)} {...a11y("priceNote")}>
            {Object.entries(PRICE_NOTES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        label="Visibility"
        name="status"
        error={errors.status}
        hint={businessApproved ? undefined : "Published services appear once your business is approved."}
      >
        <select id="status" name="status" defaultValue={v.status ?? "DRAFT"} className={inputClass(errors.status)} {...a11y("status")}>
          <option value="DRAFT">Draft: only you can see it</option>
          <option value="PUBLISHED">Published: visible to customers</option>
          <option value="ARCHIVED">Hidden: not offered right now</option>
        </select>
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
