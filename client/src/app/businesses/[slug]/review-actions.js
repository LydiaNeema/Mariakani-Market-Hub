"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { requireBusinessEditor } from "@/lib/permissions";
import { validateReply, validateReport, validateReviewForm } from "@/lib/validation/review";

function refresh(slug) {
  revalidatePath(`/businesses/${slug}`);
  revalidatePath("/businesses");
  revalidatePath("/");
}

// Write or update your own review. One per customer per business
// (also enforced by a unique rule in the database).
export async function saveReview(businessId, prevState, formData) {
  const session = await getSession();
  if (!session) return { formError: "Please log in to write a review." };
  const userId = session.user.id;

  const business = await prisma.business.findFirst({
    where: { id: String(businessId), status: "APPROVED" },
    include: { members: { where: { userId }, select: { id: true } } },
  });
  if (!business) return { formError: "This business can't be reviewed right now." };
  // Owners and staff can't rate their own business.
  if (business.members.length > 0) return { formError: "You can't review a business you manage." };

  const { data, errors, values } = validateReviewForm(formData);
  if (errors) return { errors, values };

  await prisma.review.upsert({
    where: { businessId_userId: { businessId: business.id, userId } },
    create: { ...data, businessId: business.id, userId },
    update: data, // editing keeps the status: a hidden review stays hidden
  });

  refresh(business.slug);
  return { saved: true, values };
}

export async function deleteMyReview(formData) {
  const session = await getSession();
  if (!session) return;
  // Only deletes a review that belongs to the logged-in user.
  const review = await prisma.review.findFirst({
    where: { id: String(formData.get("reviewId") ?? ""), userId: session.user.id },
    include: { business: { select: { slug: true } } },
  });
  if (!review) return;
  await prisma.review.delete({ where: { id: review.id } });
  refresh(review.business.slug);
}

// The business owner (or a manager, or an admin) replies publicly.
export async function replyToReview(reviewId, prevState, formData) {
  const review = await prisma.review.findUnique({
    where: { id: String(reviewId) },
    include: { business: { select: { id: true, slug: true } } },
  });
  if (!review) return { error: "This review no longer exists." };
  await requireBusinessEditor(review.business.id); // checked against the review's real business

  const { reply, error } = validateReply(formData);
  if (error) return { error, value: String(formData.get("reply") ?? "") };

  await prisma.review.update({ where: { id: review.id }, data: { ownerReply: reply, ownerRepliedAt: new Date() } });
  refresh(review.business.slug);
  return { saved: true };
}

export async function reportReview(reviewId, prevState, formData) {
  const session = await getSession();
  if (!session) return { error: "Please log in to report a review." };

  const review = await prisma.review.findUnique({
    where: { id: String(reviewId) },
    include: { business: { select: { slug: true } } },
  });
  if (!review || review.status !== "PUBLISHED") return { error: "This review is no longer shown." };
  if (review.userId === session.user.id) return { error: "You can't report your own review." };

  const { reason, error } = validateReport(formData);
  if (error) return { error };

  try {
    await prisma.reviewReport.create({ data: { reviewId: review.id, reporterId: session.user.id, reason } });
  } catch (e) {
    if (e.code === "P2002") return { done: true }; // already reported by this user: fine
    throw e;
  }
  return { done: true };
}
