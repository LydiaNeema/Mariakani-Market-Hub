// Rating numbers, calculated from published reviews only.
import { prisma } from "@/lib/prisma";

// { average: 4.3, count: 12, counts: { 5: 7, 4: 3, ... } } for one business
export async function getRatingSummary(businessId) {
  const groups = await prisma.review.groupBy({
    by: ["rating"],
    where: { businessId, status: "PUBLISHED" },
    _count: true,
  });
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const g of groups) counts[g.rating] = g._count;
  const count = Object.values(counts).reduce((a, b) => a + b, 0);
  const total = Object.entries(counts).reduce((sum, [stars, n]) => sum + Number(stars) * n, 0);
  return { average: count ? total / count : null, count, counts };
}

// { [businessId]: { average, count } } for a list of businesses (one query)
export async function getRatings(businessIds) {
  if (businessIds.length === 0) return {};
  const rows = await prisma.review.groupBy({
    by: ["businessId"],
    where: { businessId: { in: businessIds }, status: "PUBLISHED" },
    _avg: { rating: true },
    _count: true,
  });
  return Object.fromEntries(rows.map((r) => [r.businessId, { average: r._avg.rating, count: r._count }]));
}

// "Amina Juma" -> "Amina J." (we never show full names on public reviews)
export function reviewerName(name) {
  const [first, ...rest] = (name ?? "").trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0].toUpperCase()}.` : first || "Customer";
}
