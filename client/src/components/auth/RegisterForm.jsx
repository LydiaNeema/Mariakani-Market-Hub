"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import FormField from "@/components/auth/FormField";

const KENYAN_PHONE = /^(?:\+254|0)(?:7|1)\d{8}$/;

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Please enter a valid email address.";
  if (values.phone && !KENYAN_PHONE.test(values.phone.replace(/\s/g, "")))
    errors.phone = "Use a Kenyan number like 0712 345 678 or +254712345678.";
  if (values.password.length < 8) errors.password = "Use at least 8 characters.";
  if (values.confirm !== values.password) errors.confirm = "Passwords do not match.";
  return errors;
}

export default function RegisterForm({ redirectTo }) {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      phone: values.phone ? values.phone.replace(/\s/g, "") : undefined,
    });
    setLoading(false);

    if (error) {
      setFormError(
        error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "An account with this email already exists. Try logging in instead."
          : error.message || "Something went wrong. Please try again."
      );
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <FormField label="Full name" id="name" autoComplete="name" value={values.name} onChange={update("name")} error={errors.name} />
      <FormField label="Email" id="email" type="email" autoComplete="email" value={values.email} onChange={update("email")} error={errors.email} />
      <FormField
        label="Phone (optional)"
        id="phone"
        type="tel"
        autoComplete="tel"
        placeholder="0712 345 678"
        value={values.phone}
        onChange={update("phone")}
        error={errors.phone}
      />
      <FormField
        label="Password"
        id="password"
        type="password"
        autoComplete="new-password"
        value={values.password}
        onChange={update("password")}
        error={errors.password}
        hint="At least 8 characters."
      />
      <FormField
        label="Confirm password"
        id="confirm"
        type="password"
        autoComplete="new-password"
        value={values.confirm}
        onChange={update("confirm")}
        error={errors.confirm}
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-brand py-3 font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}