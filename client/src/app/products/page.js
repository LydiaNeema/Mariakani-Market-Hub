import Link from "next/link";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductCard, { productCardSelect } from "@/components/product/ProductCard";
import { prisma } from "@/lib/prisma";
import { parseKesToCents } from "@/lib/money";
import { getCurrentTown } from "@/lib/town";

const PAGE_SIZE = 24;

const SORTS = {
  newest: { label: "Newest", orderBy: { createdAt: "desc" } },
  "price-asc": { label: "Price: low to high", orderBy: [{ priceCents: { sort: "asc", nulls: "last" } }, { name: "asc" }] },
  "price-desc": { label: "Price: high to low", orderBy: [{ priceCents: { sort: "desc", nulls: "last" } }, { name: "asc" }] },
};

export async function generateMetadata() {
  const town = await getCurrentTown();
  return {
    title: `Products in ${town?.name ?? "your town"} · Marketplace`,
    description: `Shop groceries, fashion, electronics and more from local businesses in ${town?.name ?? "your town"}.`,
  };
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const categorySlug = String(params.category ?? "");
  const businessSlug = String(params.business ?? "");
  const sort = SORTS[params.sort] ? params.sort : "newest";
  const inStockOnly = params.instock === "1";
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1);
  // Invalid prices are simply ignored rather than causing an error page.
  const min = parseKesToCents(params.min).cents ?? null;
  const max = parseKesToCents(params.max).cents ?? null;

  const town = await getCurrentTown();
  const [categories, business] = await Promise.all([
    prisma.category.findMany({
      where: { type: "PRODUCT", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, slug: true, name: true },
    }),
    businessSlug ? prisma.business.findFirst({ where: { slug: businessSlug, status: "APPROVED" }, select: { id: true, name: true, slug: true } }) : null,
  ]);
  const category = categories.find((c) => c.slug === categorySlug);

  // Published products of approved businesses with a branch in this town.
  const where = {
    status: "PUBLISHED",
    business: { status: "APPROVED", locations: { some: { townId: town?.id ?? "none" } } },
    ...(business && { businessId: business.id }),
    ...(category && { categoryId: category.id }),
    ...(inStockOnly && { inStock: true }),
    ...((min != null || max != null) && {
      priceCents: { ...(min != null && { gte: min }), ...(max != null && { lte: max }) },
    }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: SORTS[sort].orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: productCardSelect,
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || category || business || inStockOnly || min != null || max != null);

  const linkWith = (changes) => {
    const next = new URLSearchParams();
    const merged = {
      q, category: category?.slug, business: business?.slug, sort: sort === "newest" ? undefined : sort,
      instock: inStockOnly ? "1" : undefined, min: params.min, max: params.max, page: undefined, ...changes,
    };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return `/products${query ? `?${query}` : ""}`;
  };

  const inputClass =
    "rounded-lg border border-gray-300 bg-white px-3.5 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {business ? `Products from ${business.name}` : `Products in ${town?.name ?? "your town"}`}
          </h1>
          <p className="mt-1 text-gray-600">Buy from shops near you: order on WhatsApp or call the seller.</p>

          <form action="/products" method="get" role="search" className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto]">
            {business && <input type="hidden" name="business" value={business.slug} />}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">Search products</label>
              <input id="q" name="q" type="search" defaultValue={q} placeholder="Search products…" className={`${inputClass} w-full pl-11`} />
            </div>
            <label htmlFor="category" className="sr-only">Category</label>
            <select id="category" name="category" defaultValue={category?.slug ?? ""} className={inputClass}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <label htmlFor="sort" className="sr-only">Sort by</label>
            <select id="sort" name="sort" defaultValue={sort} className={inputClass}>
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>{s.label}</option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-3 md:col-span-3">
              <label htmlFor="min" className="text-sm text-gray-700">Price (KES)</label>
              <input id="min" name="min" inputMode="numeric" defaultValue={params.min ?? ""} placeholder="Min" aria-label="Minimum price" className={`${inputClass} w-28 py-2`} />
              <span className="text-gray-400">–</span>
              <input id="max" name="max" inputMode="numeric" defaultValue={params.max ?? ""} placeholder="Max" aria-label="Maximum price" className={`${inputClass} w-28 py-2`} />
              <label className="ml-1 flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" name="instock" value="1" defaultChecked={inStockOnly} className="h-4 w-4 accent-brand" />
                In stock only
              </label>
              <button type="submit" className="ml-auto rounded-lg bg-brand px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-dark">
                Apply
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
          <p aria-live="polite">
            {total} {total === 1 ? "product" : "products"}
            {category ? ` in ${category.name}` : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          {filtered && (
            <Link href="/products" className="font-semibold text-brand hover:underline">Clear filters</Link>
          )}
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-gray-900">
              {total > 0 ? "This page is empty" : filtered ? "No products match your filters" : `No products listed in ${town?.name ?? "this town"} yet`}
            </p>
            <p className="mt-1 text-gray-600">
              {filtered ? "Try a different word, category or price range." : "Sellers: list your business, then add your products."}
            </p>
            <Link
              href={total > 0 ? linkWith({ page: undefined }) : filtered ? "/products" : "/business/new"}
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              {total > 0 ? "Go to the first page" : filtered ? "See all products" : "List your business"}
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3 text-sm">
            {page > 1 && (
              <Link href={linkWith({ page: page - 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">← Previous</Link>
            )}
            <span className="text-gray-600">Page {page} of {totalPages}</span>
            {page < totalPages && (
              <Link href={linkWith({ page: page + 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">Next →</Link>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
