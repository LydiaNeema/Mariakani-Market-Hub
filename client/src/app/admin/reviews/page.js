import Link from "next/link";
import Navbar from "@/components/Navbar";
import Stars from "@/components/review/Stars";
import ConfirmButton from "@/components/ConfirmButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { REPORT_REASONS } from "@/lib/validation/review";
import { dismissReports, hideReview, restoreReview } from "./actions";

export const metadata = { title: "Review moderation · Admin · Marketplace" };

const dateFmt = new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", day: "numeric", month: "short", year: "numeric" });

function Hidden({ reviewId }) {
  return <input type="hidden" name="reviewId" value={reviewId} />;
}

export default async function AdminReviewsPage({ searchParams }) {
  await requireAdmin();
  const { tab: requested } = await searchParams;
  const tab = requested === "hidden" ? "hidden" : "reported";

  const [reported, hidden, openCount, hiddenCount] = await Promise.all([
    tab === "reported"
      ? prisma.review.findMany({
          where: { status: "PUBLISHED", reports: { some: { status: "OPEN" } } },
          include: {
            user: { select: { name: true, email: true } },
            business: { select: { name: true, slug: true } },
            reports: { where: { status: "OPEN" }, select: { reason: true } },
          },
          orderBy: { createdAt: "asc" },
          take: 50,
        })
      : [],
    tab === "hidden"
      ? prisma.review.findMany({
          where: { status: "HIDDEN" },
          include: { user: { select: { name: true, email: true } }, business: { select: { name: true, slug: true } }, reports: { select: { reason: true } } },
          orderBy: { updatedAt: "desc" },
          take: 50,
        })
      : [],
    prisma.review.count({ where: { status: "PUBLISHED", reports: { some: { status: "OPEN" } } } }),
    prisma.review.count({ where: { status: "HIDDEN" } }),
  ]);
  const list = tab === "reported" ? reported : hidden;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">Admin</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">Review moderation</h1>
          <Link href="/admin/businesses" className="text-sm font-semibold text-brand hover:underline">Businesses →</Link>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Hide reviews that are spam, abusive, fake or share private information. Don&apos;t hide a review just because it is negative.
        </p>

        <nav className="mt-6 flex gap-2 border-b border-gray-200" aria-label="Moderation tabs">
          {[["reported", "Reported", openCount], ["hidden", "Hidden", hiddenCount]].map(([key, label, count]) => (
            <Link key={key} href={`/admin/reviews?tab=${key}`} aria-current={tab === key ? "page" : undefined}
              className={`border-b-2 px-3 py-2.5 text-sm font-medium ${tab === key ? "border-brand text-brand" : "border-transparent text-gray-600 hover:text-gray-900"}`}>
              {label} <span className="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{count}</span>
            </Link>
          ))}
        </nav>

        {list.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-600">Nothing here right now.</div>
        ) : (
          <ul className="mt-6 space-y-4">
            {list.map((r) => {
              const reasons = Object.entries(
                r.reports.reduce((acc, rep) => ({ ...acc, [rep.reason]: (acc[rep.reason] ?? 0) + 1 }), {}),
              );
              return (
                <li key={r.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars rating={r.rating} />
                    <span className="text-xs text-gray-500">{dateFmt.format(r.createdAt)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-gray-800">{r.body ?? <em className="text-gray-500">(rating only, no text)</em>}</p>
                  <p className="mt-3 text-sm text-gray-600">
                    By {r.user.name} ({r.user.email}) about{" "}
                    <Link href={`/businesses/${r.business.slug}#reviews`} className="font-semibold text-brand hover:underline">{r.business.name}</Link>
                  </p>
                  {reasons.length > 0 && (
                    <p className="mt-1 text-sm text-red-700">
                      Reported for: {reasons.map(([reason, n]) => `${REPORT_REASONS[reason] ?? reason}${n > 1 ? ` (${n})` : ""}`).join(", ")}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    {tab === "reported" ? (
                      <>
                        <form action={hideReview}><Hidden reviewId={r.id} />
                          <ConfirmButton message="Hide this review from the public?" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Hide review</ConfirmButton>
                        </form>
                        <form action={dismissReports}><Hidden reviewId={r.id} />
                          <button type="submit" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Keep it (dismiss reports)</button>
                        </form>
                      </>
                    ) : (
                      <form action={restoreReview}><Hidden reviewId={r.id} />
                        <button type="submit" className="rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white">Restore review</button>
                      </form>
                    )}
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
