import Link from "next/link";
import Navbar from "@/components/Navbar";
import StatusBadge from "@/components/business/StatusBadge";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { setBusinessStatus } from "./actions";

export const metadata = { title: "Review businesses · Admin · Marketplace" };

const TABS = [
  { status: "PENDING", label: "Pending" },
  { status: "APPROVED", label: "Live" },
  { status: "REJECTED", label: "Not approved" },
  { status: "SUSPENDED", label: "Suspended" },
];

// Which buttons to show for each status.
const ACTIONS = {
  PENDING: [
    { status: "APPROVED", label: "Approve", style: "bg-brand text-white hover:bg-brand-dark" },
    { status: "REJECTED", label: "Reject", style: "border border-red-300 text-red-700 hover:bg-red-50" },
  ],
  APPROVED: [{ status: "SUSPENDED", label: "Suspend", style: "border border-gray-300 text-gray-700 hover:bg-gray-50" }],
  REJECTED: [{ status: "APPROVED", label: "Approve", style: "bg-brand text-white hover:bg-brand-dark" }],
  SUSPENDED: [{ status: "APPROVED", label: "Restore", style: "bg-brand text-white hover:bg-brand-dark" }],
};

export default async function AdminBusinessesPage({ searchParams }) {
  await requireAdmin();

  const { status: requested } = await searchParams;
  const status = TABS.some((t) => t.status === requested) ? requested : "PENDING";

  const [businesses, counts] = await Promise.all([
    prisma.business.findMany({
      where: { status },
      orderBy: { createdAt: status === "PENDING" ? "asc" : "desc" }, // oldest pending first
      take: 50,
      include: {
        category: { select: { name: true } },
        locations: { where: { isPrimary: true }, include: { town: { select: { name: true } } } },
        members: { where: { role: "OWNER" }, include: { user: { select: { name: true, email: true } } } },
      },
    }),
    prisma.business.groupBy({ by: ["status"], _count: true }),
  ]);
  const countFor = (s) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">Admin</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">Review businesses</h1>
          <Link href="/admin/reviews" className="text-sm font-semibold text-brand hover:underline">Review moderation →</Link>
        </div>

        <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-gray-200" aria-label="Filter by status">
          {TABS.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/businesses?status=${tab.status}`}
              aria-current={tab.status === status ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${
                tab.status === status ? "border-brand text-brand" : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label} <span className="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{countFor(tab.status)}</span>
            </Link>
          ))}
        </nav>

        {businesses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">
            Nothing here right now.
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {businesses.map((b) => {
              const owner = b.members[0]?.user;
              const branch = b.locations[0];
              return (
                <li key={b.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{b.name}</h2>
                      <p className="text-sm text-gray-600">
                        {b.category?.name ?? "No category"} · {branch?.town.name ?? "No town"}
                        {branch?.address ? ` · ${branch.address}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm text-gray-700">{b.description}</p>

                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                    <div><dt className="text-gray-500">Owner</dt><dd>{owner ? `${owner.name} (${owner.email})` : "Unknown"}</dd></div>
                    <div><dt className="text-gray-500">Phone / WhatsApp</dt><dd>{b.phone}{b.whatsapp && b.whatsapp !== b.phone ? ` / ${b.whatsapp}` : ""}</dd></div>
                    <div><dt className="text-gray-500">Submitted</dt><dd>{b.createdAt.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</dd></div>
                  </dl>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {ACTIONS[b.status].map((action) => (
                      <form key={action.status} action={setBusinessStatus}>
                        <input type="hidden" name="businessId" value={b.id} />
                        <input type="hidden" name="status" value={action.status} />
                        <button type="submit" className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${action.style}`}>
                          {action.label}
                        </button>
                      </form>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}