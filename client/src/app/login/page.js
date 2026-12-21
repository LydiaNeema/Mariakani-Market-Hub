import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getSession, safeRedirectPath } from "@/lib/session";

export const metadata = { title: "Log in · Marketplace" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const redirectTo = safeRedirectPath(next);

  if (await getSession()) redirect(redirectTo);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your Marketplace account."
      footer={
        <>
          New to Marketplace?{" "}
          <Link href={`/register${next ? `?next=${encodeURIComponent(redirectTo)}` : ""}`} className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}