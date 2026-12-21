import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { getSession, safeRedirectPath } from "@/lib/session";

export const metadata = { title: "Create an account · Marketplace" };

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;
  const redirectTo = safeRedirectPath(next);

  if (await getSession()) redirect(redirectTo);

  return (
    <AuthShell
      title="Create your account"
      subtitle="Shop, book events and, when you're ready, list your business."
      footer={
        <>
          Already have an account?{" "}
          <Link href={`/login${next ? `?next=${encodeURIComponent(redirectTo)}` : ""}`} className="font-semibold text-brand hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm redirectTo={redirectTo} />
    </AuthShell>
  );
}