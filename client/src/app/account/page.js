import Link from "next/link";
import Navbar from "@/components/Navbar";
import SignOutButton from "@/components/auth/SignOutButton";
import StatusBadge from "@/components/business/StatusBadge";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";

export const metadata = { title: "My account · Marketplace" };

const STATUS_HELP = {
  PENDING: "We're reviewing your listing. It will appear on Marketplace once approved.",
  APPROVED: "Your business is live on Marketplace.",
  REJECTED: "This listing wasn't approved. Contact us for details.",
  SUSPENDED: "This listing is hidden. Contact us for details.",
};

export default async function AccountPage({ searchParams }) {
  const user = await requireUser("/account");
  const { created } = await searchParams;

  const memberships = await prisma.businessMember.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      business: {
        include: {
          category: { select: { name: true } },
          locations: { where: { isPrimary: true }, include: { town: { select: { name: true } } } },
        },
      },
    },
  });

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <div className="mx-auto max-w-3xl px-6 py-10">
        {created && (
          <div role="status" className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Thanks! Your business has been submitted for review.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My account</h1>
            <p className="mt-1 text-gray-600">Hello, {user.name.split(" ")[0]} 👋</p>
          </div>
          {user.role === "admin" && (
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/businesses"
                className="rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
              >
                Admin: review businesses
              </Link>
              <Link
                href="/admin/reviews"
                className="rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
              >
                Admin: moderate reviews
              </Link>
            </div>
          )}
        </div>

        <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">My businesses</h2>
            <Link href="/business/new" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              + List a business
            </Link>
          </div>

          {memberships.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600">
              You haven&apos;t listed a business yet. Listing is free and helps customers in your town find you.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {memberships.map(({ business: b, role }) => (
                <li key={b.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                   <Link href={`/businesses/${b.slug}`} className="font-semibold text-gray-900 hover:text-brand">
  {b.name}
</Link>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-0.5 text-sm text-gray-600">
                    {b.category?.name} · {b.locations[0]?.town.name}
                    {role !== "OWNER" ? ` · ${role.toLowerCase()}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{STATUS_HELP[b.status]}</p>
                  {(role === "OWNER" || role === "MANAGER") && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                      <Link href={`/business/${b.id}/edit`} className="text-brand hover:underline">
                        Edit details &amp; photos
                      </Link>
                      <Link href={`/business/${b.id}/products`} className="text-brand hover:underline">
                        Manage products
                      </Link>
                      <Link href={`/business/${b.id}/services`} className="text-brand hover:underline">
                        Manage services
                      </Link>
                      <Link href={`/business/${b.id}/events`} className="text-brand hover:underline">
                        Manage events
                      </Link>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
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

        <div className="mt-8">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}