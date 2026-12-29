"use client";

import { useActionState } from "react";

const inputClass = (error) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    error ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:border-brand focus:ring-brand/20"
  }`;

// One small form per ticket type (and one empty one for adding).
// prefix keeps the ids unique when several forms are on the page.
export default function TicketTypeForm({ action, initialValues = {}, submitLabel, prefix }) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.errors ?? {};
  const v = state.values ?? initialValues;
  const id = (name) => `${prefix}-${name}`;
  const err = (name) =>
    errors[name] && <p id={id(`${name}-error`)} className="mt-1 text-xs text-red-600">{errors[name]}</p>;
  const a11y = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": id(`${name}-error`) } : {});

  return (
    <form action={formAction} noValidate key={JSON.stringify(v)} className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto] sm:items-start">
      <div className="col-span-2 sm:col-span-1">
        <label htmlFor={id("name")} className="mb-1 block text-xs font-medium text-gray-600">Ticket name</label>
        <input id={id("name")} name="name" defaultValue={v.name} placeholder="Early Bird" maxLength={40} className={inputClass(errors.name)} {...a11y("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={id("price")} className="mb-1 block text-xs font-medium text-gray-600">Price (KES)</label>
        <input id={id("price")} name="price" inputMode="decimal" defaultValue={v.price} placeholder="0 = free" className={inputClass(errors.price)} {...a11y("price")} />
        {err("price")}
      </div>
      <div>
        <label htmlFor={id("quantity")} className="mb-1 block text-xs font-medium text-gray-600">Tickets available</label>
        <input id={id("quantity")} name="quantity" inputMode="numeric" defaultValue={v.quantity} placeholder="100" className={inputClass(errors.quantity)} {...a11y("quantity")} />
        {err("quantity")}
      </div>
      <div>
        <label htmlFor={id("maxPerOrder")} className="mb-1 block text-xs font-medium text-gray-600">Max per person</label>
        <input id={id("maxPerOrder")} name="maxPerOrder" inputMode="numeric" defaultValue={v.maxPerOrder ?? "10"} className={inputClass(errors.maxPerOrder)} {...a11y("maxPerOrder")} />
        {err("maxPerOrder")}
      </div>
      <div className="col-span-2 sm:col-span-1 sm:pt-5">
        <button type="submit" disabled={pending} className="w-full rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-60 sm:w-auto">
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
      {(state.formError || state.saved || state.added) && (
        <p role="status" className={`col-span-2 text-xs sm:col-span-5 ${state.formError ? "text-red-600" : "text-green-700"}`}>
          {state.formError ?? (state.added ? "Ticket type added." : "Saved.")}
        </p>
      )}
    </form>
  );
}
