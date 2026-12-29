import Link from "next/link";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import EventCard, { eventCardSelect } from "@/components/event/EventCard";
import { prisma } from "@/lib/prisma";
import { startOfTodayKenya } from "@/lib/datetime";
import { getCurrentTown } from "@/lib/town";

const PAGE_SIZE = 24;
const DAY = 24 * 60 * 60 * 1000;

// Date filters. Each returns the latest start time to include.
const WHEN = {
  upcoming: { label: "All upcoming", until: () => null },
  today: { label: "Today", until: () => new Date(startOfTodayKenya().getTime() + DAY) },
  week: { label: "Next 7 days", until: () => new Date(Date.now() + 7 * DAY) },
  month: { label: "Next 30 days", until: () => new Date(Date.now() + 30 * DAY) },
};

export async function generateMetadata() {
  const town = await getCurrentTown();
  return {
    title: `Events in ${town?.name ?? "your town"} · Marketplace`,
    description: `Concerts, church events, workshops and more happening in ${town?.name ?? "your town"}.`,
  };
}

export default async function EventsPage({ searchParams }) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const categorySlug = String(params.category ?? "");
  const when = WHEN[params.when] ? params.when : "upcoming";
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1);

  const town = await getCurrentTown();
  const categories = await prisma.category.findMany({
    where: { type: "EVENT", parentId: null },
    orderBy: { position: "asc" },
    select: { id: true, slug: true, name: true },
  });
  const category = categories.find((c) => c.slug === categorySlug);

  const now = new Date();
  const until = WHEN[when].until();
  // Published events by approved businesses, in this town, that haven't ended.
  const where = {
    status: "PUBLISHED",
    townId: town?.id ?? "none",
    business: { status: "APPROVED" },
    AND: [
      { OR: [{ endsAt: { gte: now } }, { endsAt: null, startsAt: { gte: now } }] },
      ...(until ? [{ startsAt: { lt: until } }] : []),
    ],
    ...(category && { categoryId: category.id }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { venueName: { contains: q, mode: "insensitive" } },
        { business: { name: { contains: q, mode: "insensitive" } } },
      ],
    }),
  };

  const [events, total] = await Promise.all([
    prisma.event.findMany({ where, orderBy: { startsAt: "asc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: eventCardSelect }),
    prisma.event.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || category || when !== "upcoming");

  const linkWith = (changes) => {
    const next = new URLSearchParams();
    const merged = { q, category: category?.slug, when: when === "upcoming" ? undefined : when, page: undefined, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    const query = next.toString();
    return `/events${query ? `?${query}` : ""}`;
  };

  const inputClass =
    "rounded-lg border border-gray-300 bg-white px-3.5 py-3 text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Events in {town?.name ?? "your town"}</h1>
          <p className="mt-1 text-gray-600">Concerts, church events, workshops, club nights and more.</p>

          <form action="/events" method="get" role="search" className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">Search events</label>
              <input id="q" name="q" type="search" defaultValue={q} placeholder="Search events, venues, organisers…" className={`${inputClass} w-full pl-11`} />
            </div>
            <label htmlFor="category" className="sr-only">Category</label>
            <select id="category" name="category" defaultValue={category?.slug ?? ""} className={inputClass}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <label htmlFor="when" className="sr-only">When</label>
            <select id="when" name="when" defaultValue={when} className={inputClass}>
              {Object.entries(WHEN).map(([key, w]) => (
                <option key={key} value={key}>{w.label}</option>
              ))}
            </select>
            <button type="submit" className="rounded-lg bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">Search</button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
          <p aria-live="polite">
            {total} {total === 1 ? "event" : "events"}
            {category ? ` in ${category.name}` : ""}
            {when !== "upcoming" ? ` · ${WHEN[when].label.toLowerCase()}` : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          {filtered && <Link href="/events" className="font-semibold text-brand hover:underline">Clear filters</Link>}
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <p className="text-lg font-semibold text-gray-900">
              {total > 0 ? "This page is empty" : filtered ? "No events match your search" : `No upcoming events in ${town?.name ?? "this town"} yet`}
            </p>
            <p className="mt-1 text-gray-600">
              {filtered ? "Try a different word, category or date range." : "Organising something? List your business, then create your event."}
            </p>
            <Link
              href={total > 0 ? linkWith({ page: undefined }) : filtered ? "/events" : "/business/new"}
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              {total > 0 ? "Go to the first page" : filtered ? "See all events" : "List your business"}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3 text-sm">
            {page > 1 && <Link href={linkWith({ page: page - 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">← Previous</Link>}
            <span className="text-gray-600">Page {page} of {totalPages}</span>
            {page < totalPages && <Link href={linkWith({ page: page + 1 })} className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50">Next →</Link>}
          </nav>
        )}
      </div>
    </main>
  );
}
