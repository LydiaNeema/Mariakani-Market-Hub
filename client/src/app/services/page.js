import Link from "next/link";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import ServiceCard, { serviceCardSelect } from "@/components/service/ServiceCard";
import { prisma } from "@/lib/prisma";
import { getCurrentTown } from "@/lib/town";

const PAGE_SIZE = 24;

export async function generateMetadata() {
  const town = await getCurrentTown();
  return {
    title: `Services in ${town?.name ?? "your town"} · Marketplace`,
    description: `Find salons, photographers, caterers, fundis and other service providers in ${town?.name ?? "your town"}.`,
  };
}

export default async function ServicesPage({ searchParams }) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const categorySlug = String(params.category ?? "");
  const businessSlug = String(params.business ?? "");
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1);

  const town = await getCurrentTown();
  const [categories, business] = await Promise.all([
    prisma.category.findMany({
      where: { type: "SERVICE", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, slug: true, name: true },
    }),
    businessSlug ? prisma.business.findFirst({ where: { slug: businessSlug, status: "APPROVED" }, select: { id: true, name: true, slug: true } }) : null,
  ]);
  const category = categories.find((c) => c.slug === categorySlug);

  const where = {
    status: "PUBLISHED",
    business: { status: "APPROVED", locations: { some: { townId: town?.id ?? "none" } } },
    ...(business && { businessId: business.id }),
    ...(category && { categoryId: category.id }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { business: { name: { contains: q, mode: "insensitive" } } },
      ],
    }),
  };

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: serviceCardSelect,
    }),
    prisma.service.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || category || business);

  const linkWith = (changes) => {
    const next = new URLSearchParams();
    const merged = { q, category: category?.slug, business: business?.slug, page: undefined, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return `/services${query ? `?${query}` : ""}`;
  };

  const inputClass =
    "rounded-lg border border-gray-300 bg-white px-3.5 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {business ? `Services from ${business.name}` : `Services in ${town?.name ?? "your town"}`}
          </h1>
          <p className="mt-1 text-gray-600">Beauty, photography, catering, repairs and more: book on WhatsApp.</p>

          <form action="/services" method="get" role="search" className="mt-6 flex flex-col gap-3 sm:flex-row">
            {business && <input type="hidden" name="business" value={business.slug} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">Search services</label>
              <input id="q" name="q" type="search" defaultValue={q} placeholder="e.g. braids, wedding photos, plumber…" className={`${inputClass} w-full pl-11`} />
            </div>
            <label htmlFor="category" className="sr-only">Category</label>
            <select id="category" name="category" defaultValue={category?.slug ?? ""} className={`${inputClass} sm:w-56`}>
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
            {total} {total === 1 ? "service" : "services"}
            {category ? ` in ${category.name}` : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          {filtered && <Link href="/services" className="font-semibold text-brand hover:underline">Clear filters</Link>}
        </div>

        {services.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-gray-900">
              {total > 0 ? "This page is empty" : filtered ? "No services match your search" : `No services listed in ${town?.name ?? "this town"} yet`}
            </p>
            <p className="mt-1 text-gray-600">
              {filtered ? "Try a different word or category." : "Offer a service? List your business, then add your services."}
            </p>
            <Link
              href={total > 0 ? linkWith({ page: undefined }) : filtered ? "/services" : "/business/new"}
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              {total > 0 ? "Go to the first page" : filtered ? "See all services" : "List your business"}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.id}>
                <ServiceCard service={s} />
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
