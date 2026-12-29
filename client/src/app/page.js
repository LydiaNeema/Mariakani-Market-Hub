import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Search, ShoppingBag, Sparkles, Store } from "lucide-react";
import Navbar from "@/components/Navbar";
import BusinessCard from "@/components/business/BusinessCard";
import EventCard, { eventCardSelect } from "@/components/event/EventCard";
import ProductCard, { productCardSelect } from "@/components/product/ProductCard";
import ServiceCard, { serviceCardSelect } from "@/components/service/ServiceCard";
import { prisma } from "@/lib/prisma";
import { getRatings } from "@/lib/reviews";
import { getCurrentTown } from "@/lib/town";

// Rebuilt for every visit: it shows the visitor's town and the latest listings.
export const dynamic = "force-dynamic";

function SectionHeader({ title, subtitle, href, linkLabel }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="mt-1 text-gray-600">{subtitle}</p>}
      </div>
      <Link href={href} className="text-sm font-semibold text-brand hover:underline">{linkLabel} →</Link>
    </div>
  );
}

export default async function HomePage() {
  const town = await getCurrentTown();
  const townId = town?.id ?? "none";
  const now = new Date();

  const liveBusiness = { status: "APPROVED", locations: { some: { townId } } };
  const upcoming = { OR: [{ endsAt: { gte: now } }, { endsAt: null, startsAt: { gte: now } }] };

  const [counts, events, products, services, businessPool] = await Promise.all([
    Promise.all([
      prisma.product.count({ where: { status: "PUBLISHED", business: liveBusiness } }),
      prisma.business.count({ where: liveBusiness }),
      prisma.service.count({ where: { status: "PUBLISHED", business: liveBusiness } }),
      prisma.event.count({ where: { status: "PUBLISHED", townId, business: { status: "APPROVED" }, ...upcoming } }),
    ]),
    prisma.event.findMany({
      where: { status: "PUBLISHED", townId, business: { status: "APPROVED" }, ...upcoming },
      orderBy: { startsAt: "asc" },
      take: 3,
      select: eventCardSelect,
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED", business: liveBusiness },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: productCardSelect,
    }),
    prisma.service.findMany({
      where: { status: "PUBLISHED", business: liveBusiness },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: serviceCardSelect,
    }),
    prisma.business.findMany({
      where: liveBusiness,
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true, slug: true, name: true, description: true, logoUrl: true,
        category: { select: { name: true } },
        locations: { where: { townId }, take: 1, select: { address: true, town: { select: { name: true } } } },
      },
    }),
  ]);
  const [productCount, businessCount, serviceCount, eventCount] = counts;

  // "Top rated": best average first (businesses with reviews before those without), then newest.
  const ratings = await getRatings(businessPool.map((b) => b.id));
  const businesses = [...businessPool]
    .sort((a, b) => (ratings[b.id]?.average ?? 0) - (ratings[a.id]?.average ?? 0) || (ratings[b.id]?.count ?? 0) - (ratings[a.id]?.count ?? 0))
    .slice(0, 6);

  const townName = town?.name ?? "your town";
  const tiles = [
    { href: "/products", label: "Products", count: productCount, icon: ShoppingBag, note: "From local shops" },
    { href: "/businesses", label: "Businesses", count: businessCount, icon: Store, note: "Shops, food, salons…" },
    { href: "/services", label: "Services", count: serviceCount, icon: Sparkles, note: "Beauty, repairs, catering…" },
    { href: "/events", label: "Events", count: eventCount, icon: CalendarDays, note: "What's on soon" },
  ];
  const nothingYet = productCount + businessCount + serviceCount + eventCount === 0;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {/* HERO */}
      <section aria-label="Welcome" className="relative overflow-hidden">
        <Image src="/hero-mariakani.jpg" alt="" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand/90 via-brand/80 to-gray-900/80" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1200px] px-6 py-16 text-white sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-200">Now in {townName}</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Everything {townName} has to offer, in one place
          </h1>
          <p className="mt-4 max-w-xl text-lg text-green-50">
            Find local shops, services and events, then order or book straight on WhatsApp.
          </p>

          <form action="/search" method="get" role="search" className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row">
            <label htmlFor="home-type" className="sr-only">What are you looking for?</label>
            <select id="home-type" name="type" defaultValue="products" className="rounded-xl border-0 bg-gray-100 px-3 py-3 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand">
              <option value="products">Products</option>
              <option value="businesses">Businesses</option>
              <option value="services">Services</option>
              <option value="events">Events</option>
            </select>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <label htmlFor="home-q" className="sr-only">Search</label>
              <input id="home-q" name="q" type="search" placeholder="Try “rice”, “salon” or “concert”" className="w-full rounded-xl border-0 py-3 pl-10 pr-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand" />
            </div>
            <button type="submit" className="rounded-xl bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">Search</button>
          </form>
        </div>
      </section>

      {/* QUICK LINKS */}
      <section aria-label="Browse" className="mx-auto -mt-8 max-w-[1200px] px-6">
        <ul className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map(({ href, label, count, icon: Icon, note }) => (
            <li key={href}>
              <Link href={href} className="flex h-full items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-gray-900">{label}</span>
                  <span className="block truncate text-xs text-gray-500">{count > 0 ? `${count} in ${townName}` : note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-14 px-6 py-14">
        {nothingYet && (
          <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-gray-900">Marketplace is just getting started in {townName}</h2>
            <p className="mx-auto mt-2 max-w-lg text-gray-600">
              Own a shop, salon, restaurant or other business? List it for free and be among the first customers see.
            </p>
            <Link href="/business/new" className="mt-5 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">List your business</Link>
          </section>
        )}

        {events.length > 0 && (
          <section>
            <SectionHeader title={`Happening in ${townName}`} subtitle="Upcoming events near you" href="/events" linkLabel="All events" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e) => <li key={e.id}><EventCard event={e} /></li>)}
            </ul>
          </section>
        )}

        {products.length > 0 && (
          <section>
            <SectionHeader title="New in the shops" subtitle="The latest products from local businesses" href="/products" linkLabel="All products" />
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
            </ul>
          </section>
        )}

        {businesses.length > 0 && (
          <section>
            <SectionHeader title="Top-rated businesses" subtitle={`Trusted by customers in ${townName}`} href="/businesses" linkLabel="All businesses" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {businesses.map((b) => <li key={b.id}><BusinessCard business={b} rating={ratings[b.id] ?? null} /></li>)}
            </ul>
          </section>
        )}

        {services.length > 0 && (
          <section>
            <SectionHeader title="Services you can book" subtitle="Beauty, catering, repairs and more" href="/services" linkLabel="All services" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => <li key={s.id}><ServiceCard service={s} /></li>)}
            </ul>
          </section>
        )}

        {/* FOR BUSINESSES */}
        <section className="overflow-hidden rounded-3xl bg-gray-900 text-white">
          <div className="grid gap-8 px-6 py-10 sm:px-10 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Grow your business in {townName}</h2>
              <p className="mt-2 text-gray-300">
                Get found by customers searching for what you sell. Listing is free.
              </p>
              <Link href="/business/new" className="mt-6 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">List your business</Link>
            </div>
            <ol className="space-y-4">
              {[
                ["Create your free profile", "Add your logo, photos, location and contact numbers."],
                ["Add what you offer", "Products with prices, services, or upcoming events with tickets."],
                ["Get calls and WhatsApp orders", "Customers reach you directly; no middleman."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-bold">{i + 1}</span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-gray-300">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </main>
  );
}
