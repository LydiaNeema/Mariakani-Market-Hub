"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";

async function refresh(reviewId) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, include: { business: { select: { slug: true } } } });
  revalidatePath("/admin/reviews");
  if (review) revalidatePath(`/businesses/${review.business.slug}`);
}

// Hide a review from the public and close all reports about it.
export async function hideReview(formData) {
  await requireAdmin();
  const reviewId = String(formData.get("reviewId") ?? "");
  await prisma.$transaction([
    prisma.review.update({ where: { id: reviewId }, data: { status: "HIDDEN" } }),
    prisma.reviewReport.updateMany({ where: { reviewId, status: "OPEN" }, data: { status: "RESOLVED", resolvedAt: new Date() } }),
  ]);
  await refresh(reviewId);
}

export async function restoreReview(formData) {
  await requireAdmin();
  const reviewId = String(formData.get("reviewId") ?? "");
  await prisma.review.update({ where: { id: reviewId }, data: { status: "PUBLISHED" } });
  await refresh(reviewId);
}

// The review is fine: keep it and close the reports.
export async function dismissReports(formData) {
  await requireAdmin();
  const reviewId = String(formData.get("reviewId") ?? "");
  await prisma.reviewReport.updateMany({ where: { reviewId, status: "OPEN" }, data: { status: "DISMISSED", resolvedAt: new Date() } });
  await refresh(reviewId);
}
