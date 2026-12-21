import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import SignOutButton from "@/components/auth/SignOutButton";
import { getSession } from "@/lib/session";

export const metadata = { title: "My account · Marketplace" };

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/account");

  const { user } = session;
  const memberSince = new Date(user.createdAt).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900">My account</h1>
        <p className="mt-1 text-gray-600">Hello, {user.name.split(" ")[0]} 👋</p>

        <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-gray-500">Name</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Email</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Phone</dt>
              <dd className="font-medium">{user.phone || "Not added"}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Member since</dt>
              <dd className="font-medium">{memberSince}</dd>
            </div>
          </dl>
        </section>

        <section className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">Coming soon</h2>
          <p className="mt-1 text-sm text-gray-600">
            Your orders, tickets, saved listings and businesses will appear here.
          </p>
        </section>

        <div className="mt-8">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}