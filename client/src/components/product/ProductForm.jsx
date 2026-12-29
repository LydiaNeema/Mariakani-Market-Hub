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

export default function ProductForm({ action, categories, initialValues, submitLabel, pendingLabel, businessApproved }) {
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

      <Field label="Product name" name="name" error={errors.name}>
        <input id="name" name="name" defaultValue={v.name} maxLength={100} placeholder="e.g. Pishori rice 2kg" className={inputClass(errors.name)} {...a11y("name")} />
      </Field>

      <Field label="Category" name="categoryId" error={errors.categoryId}>
        <select id="categoryId" name="categoryId" defaultValue={v.categoryId ?? ""} className={inputClass(errors.categoryId)} {...a11y("categoryId")}>
          <option value="" disabled>Choose a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Description" name="description" error={errors.description} optional hint="Size, colour, brand, condition: whatever helps a customer decide.">
        <textarea id="description" name="description" rows={4} maxLength={2000} defaultValue={v.description} className={inputClass(errors.description)} {...a11y("description")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Price (KES)" name="price" error={errors.price} optional hint="Leave empty to show “Price on request”.">
          <input id="price" name="price" inputMode="decimal" defaultValue={v.price} placeholder="1,500" className={inputClass(errors.price)} {...a11y("price")} />
        </Field>
        <Field label="Quantity in stock" name="stockQuantity" error={errors.stockQuantity} optional hint="Leave empty if you don't count stock.">
          <input id="stockQuantity" name="stockQuantity" inputMode="numeric" defaultValue={v.stockQuantity} className={inputClass(errors.stockQuantity)} {...a11y("stockQuantity")} />
        </Field>
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-gray-800">
        <input type="checkbox" name="inStock" defaultChecked={v.inStock} className="h-5 w-5 rounded border-gray-300 accent-brand" />
        Available now (in stock)
      </label>

      <Field
        label="Visibility"
        name="status"
        error={errors.status}
        hint={businessApproved ? undefined : "Published products appear once your business is approved."}
      >
        <select id="status" name="status" defaultValue={v.status ?? "DRAFT"} className={inputClass(errors.status)} {...a11y("status")}>
          <option value="DRAFT">Draft: only you can see it</option>
          <option value="PUBLISHED">Published: visible to customers</option>
          <option value="ARCHIVED">Hidden: no longer sold</option>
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
