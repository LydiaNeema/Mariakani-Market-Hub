import Link from "next/link";
import Stars from "@/components/review/Stars";
import ReviewForm from "@/components/review/ReviewForm";
import ReplyForm from "@/components/review/ReplyForm";
import ReportForm from "@/components/review/ReportForm";
import { prisma } from "@/lib/prisma";
import { getRatingSummary, reviewerName } from "@/lib/reviews";
import { deleteMyReview, replyToReview, reportReview, saveReview } from "@/app/businesses/[slug]/review-actions";

const dateFmt = new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", day: "numeric", month: "short", year: "numeric" });

export default async function ReviewsSection({ business, session, isMember, canEdit }) {
  const userId = session?.user.id;
  const [summary, reviews, mine] = await Promise.all([
    getRatingSummary(business.id),
    prisma.review.findMany({
      where: { businessId: business.id, status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { user: { select: { name: true } } },
    }),
    userId ? prisma.review.findUnique({ where: { businessId_userId: { businessId: business.id, userId } } }) : null,
  ]);
  const canReview = business.status === "APPROVED" && !isMember;

  return (
    <section id="reviews" className="scroll-mt-24 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Reviews</h2>

      {summary.count > 0 ? (
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="text-center sm:w-32">
            <p className="text-4xl font-bold text-gray-900">{summary.average.toFixed(1)}</p>
            <Stars rating={summary.average} />
            <p className="mt-1 text-sm text-gray-500">{summary.count} {summary.count === 1 ? "review" : "reviews"}</p>
          </div>
          <ul className="flex-1 space-y-1" aria-label="Ratings breakdown">
            {[5, 4, 3, 2, 1].map((n) => (
              <li key={n} className="flex items-center gap-2 text-sm">
                <span className="w-12 text-gray-600">{n} star</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(summary.counts[n] / summary.count) * 100}%` }} />
                </span>
                <span className="w-6 text-right text-gray-500">{summary.counts[n]}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-sm text-gray-600">No reviews yet. Have you used this business? Be the first to share your experience.</p>
      )}

      {/* Write / edit your review */}
      {canReview && (
        <div className="mt-6 border-t border-gray-100 pt-6">
          <h3 className="mb-3 font-semibold text-gray-900">{mine ? "Your review" : "Write a review"}</h3>
          {mine?.status === "HIDDEN" && (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Your review was hidden by our moderators for breaking the review rules.</p>
          )}
          {session ? (
            <>
              <ReviewForm action={saveReview.bind(null, business.id)} initialValues={mine ? { rating: String(mine.rating), body: mine.body ?? "" } : {}} isEdit={Boolean(mine)} />
              {mine && (
                <form action={deleteMyReview} className="mt-2">
                  <input type="hidden" name="reviewId" value={mine.id} />
                  <button type="submit" className="text-sm text-red-600 hover:underline">Delete my review</button>
                </form>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-600">
              <Link href={`/login?next=${encodeURIComponent(`/businesses/${business.slug}#reviews`)}`} className="font-semibold text-brand hover:underline">Log in</Link>{" "}
              to write a review.
            </p>
          )}
        </div>
      )}

      {/* The list */}
      {reviews.length > 0 && (
        <ul className="mt-6 divide-y divide-gray-100 border-t border-gray-100">
          {reviews.map((r) => (
            <li key={r.id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Stars rating={r.rating} />
                  <span className="font-medium text-gray-900">{reviewerName(r.user.name)}</span>
                  {r.userId === userId && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">You</span>}
                </span>
                <time className="text-xs text-gray-500" dateTime={r.createdAt.toISOString()}>{dateFmt.format(r.createdAt)}</time>
              </div>
              {r.body && <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{r.body}</p>}

              {r.ownerReply && (
                <div className="mt-3 rounded-lg border-l-4 border-brand bg-gray-50 px-4 py-3">
                  <p className="text-xs font-semibold text-gray-900">Reply from {business.name}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-gray-700">{r.ownerReply}</p>
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-4">
                {canEdit && <ReplyForm action={replyToReview.bind(null, r.id)} existingReply={r.ownerReply} />}
                {session && r.userId !== userId && <ReportForm action={reportReview.bind(null, r.id)} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
