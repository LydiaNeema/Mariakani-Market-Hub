import Link from "next/link";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import BusinessCard from "@/components/business/BusinessCard";
import { prisma } from "@/lib/prisma";
import { getCurrentTown } from "@/lib/town";
import { getRatings } from "@/lib/reviews";

const PAGE_SIZE = 24;

export async function generateMetadata() {
  const town = await getCurrentTown();
  return {
    title: `Businesses in ${town?.name ?? "your town"} · Marketplace`,
    description: `Find shops, restaurants, salons and other local businesses in ${town?.name ?? "your town"}.`,
  };
}

export default async function BusinessesPage({ searchParams }) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const categorySlug = String(params.category ?? "");
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1);

  const town = await getCurrentTown();
  const categories = await prisma.category.findMany({
    where: { type: "BUSINESS", parentId: null },
    orderBy: { position: "asc" },
    select: { id: true, slug: true, name: true },
  });
  const category = categories.find((c) => c.slug === categorySlug);

  // Only approved businesses with a branch in the visitor's town.
  const where = {
    status: "APPROVED",
    locations: { some: { townId: town?.id ?? "none" } },
    ...(category && { categoryId: category.id }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [businesses, total] = await Promise.all([
    prisma.business.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        logoUrl: true,
        category: { select: { name: true } },
        locations: {
          where: { townId: town?.id ?? "none" },
          take: 1,
          select: { address: true, town: { select: { name: true } } },
        },
      },
    }),
    prisma.business.count({ where }),
  ]);

  const ratings = await getRatings(businesses.map((b) => b.id));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || category);

  // Build a link that keeps the current filters but changes one value.
  const linkWith = (changes) => {
    const next = new URLSearchParams();
    const merged = { q, category: category?.slug, page: undefined, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return `/businesses${query ? `?${query}` : ""}`;
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Businesses in {town?.name ?? "your town"}</h1>
          <p className="mt-1 text-gray-600">Shops, food, services and more, right around you.</p>

          {/* A plain GET form: works even before JavaScript loads, and the
              filters end up in the URL, so results can be shared and bookmarked. */}
          <form action="/businesses" method="get" role="search" className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">Search businesses</label>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search by name or what they sell…"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <label htmlFor="category" className="sr-only">Category</label>
            <select
              id="category"
              name="category"
              defaultValue={category?.slug ?? ""}
              className="rounded-lg border border-gray-300 bg-white px-3.5 py-3 text-gray-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:w-56"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <button type="submit" className="rounded-lg bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
          <p aria-live="polite">
            {total} {total === 1 ? "business" : "businesses"}
            {category ? ` in ${category.name}` : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          {filtered && (
            <Link href="/businesses" className="font-semibold text-brand hover:underline">
              Clear filters
            </Link>
          )}
        </div>

        {businesses.length === 0 && total > 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-gray-900">This page is empty</p>
            <Link href={linkWith({ page: undefined })} className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
              Go to the first page
            </Link>
          </div>
        ) : businesses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-gray-900">
              {filtered ? "No businesses match your search" : `No businesses listed in ${town?.name ?? "this town"} yet`}
            </p>
            <p className="mt-1 text-gray-600">
              {filtered ? "Try a different word or category." : "Be the first: listing your business is free."}
            </p>
            <Link
              href={filtered ? "/businesses" : "/business/new"}
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              {filtered ? "See all businesses" : "List your business"}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((b) => (
              <li key={b.id}>
                <BusinessCard business={b} rating={ratings[b.id] ?? null} />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3 text-sm">
            {page > 1 && (
              <Link href={linkWith({ page: page - 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">
                ← Previous
              </Link>
            )}
            <span className="text-gray-600">Page {page} of {totalPages}</span>
            {page < totalPages && (
              <Link href={linkWith({ page: page + 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">
                Next →
              </Link>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}