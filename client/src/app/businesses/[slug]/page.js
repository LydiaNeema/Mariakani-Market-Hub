import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Navbar from "@/components/Navbar";
import { BusinessAvatar } from "@/components/business/BusinessCard";
import StatusBadge from "@/components/business/StatusBadge";
import ProductCard, { productCardSelect } from "@/components/product/ProductCard";
import ServiceCard, { serviceCardSelect } from "@/components/service/ServiceCard";
import EventCard, { eventCardSelect } from "@/components/event/EventCard";
import ReviewsSection from "@/components/review/ReviewsSection";
import { RatingBadge } from "@/components/review/Stars";
import { getRatings } from "@/lib/reviews";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatKenyanPhone, telLink, whatsappLink } from "@/lib/contact";

async function getBusiness(slug) {
  return prisma.business.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, slug: true } },
      locations: {
        orderBy: { isPrimary: "desc" },
        include: { town: { select: { name: true } } },
      },
      members: { select: { userId: true, role: true } },
      photos: { orderBy: { position: "asc" } },
    },
  });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business || business.status !== "APPROVED") return { title: "Business not found · Marketplace" };
  return {
    title: `${business.name} · Marketplace`,
    description: business.description?.slice(0, 160),
  };
}

export default async function BusinessProfilePage({ params }) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) notFound();

  // Approved businesses are public. Owners and admins can preview the others.
  const session = await getSession();
  const isAdmin = session?.user.role === "admin";
  const membership = business.members.find((m) => m.userId === session?.user.id);
  if (business.status !== "APPROVED" && !isAdmin && !membership) notFound();
  const canEdit = isAdmin || ["OWNER", "MANAGER"].includes(membership?.role);

  const greeting = `Hello ${business.name}, I found you on Marketplace.`;

  const productWhere = { businessId: business.id, status: "PUBLISHED" };
  const serviceWhere = { businessId: business.id, status: "PUBLISHED" };
  const now = new Date();
  const [products, productCount, services, serviceCount, events, ratings] = await Promise.all([
    prisma.product.findMany({ where: productWhere, orderBy: { createdAt: "desc" }, take: 6, select: productCardSelect }),
    prisma.product.count({ where: productWhere }),
    prisma.service.findMany({ where: serviceWhere, orderBy: { createdAt: "desc" }, take: 4, select: serviceCardSelect }),
    prisma.service.count({ where: serviceWhere }),
    prisma.event.findMany({
      where: {
        businessId: business.id,
        status: "PUBLISHED",
        OR: [{ endsAt: { gte: now } }, { endsAt: null, startsAt: { gte: now } }],
      },
      orderBy: { startsAt: "asc" },
      take: 4,
      select: eventCardSelect,
    }),
    getRatings([business.id]),
  ]);

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {business.status !== "APPROVED" && (
        <div role="status" className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-6 py-3 text-sm text-amber-900">
            <StatusBadge status={business.status} />
            Only you and Marketplace admins can see this page until it is approved.
          </div>
        </div>
      )}

      <div className="mx-auto max-w-4xl px-6 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
          <Link href="/businesses" className="hover:text-brand">Businesses</Link>
          {business.category && (
            <>
              {" / "}
              <Link href={`/businesses?category=${business.category.slug}`} className="hover:text-brand">
                {business.category.name}
              </Link>
            </>
          )}
        </nav>

        <section className="mt-4 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {business.coverUrl && (
            <div className="relative aspect-[3/1] w-full bg-gray-100">
              <Image src={business.coverUrl} alt="" fill priority sizes="(min-width: 896px) 848px, 100vw" className="object-cover" />
            </div>
          )}
          <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {business.logoUrl ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
                <Image src={business.logoUrl} alt={`${business.name} logo`} fill sizes="80px" className="object-cover" />
              </div>
            ) : (
              <BusinessAvatar name={business.name} size="lg" />
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{business.name}</h1>
              {business.category && <p className="mt-1 text-gray-600">{business.category.name}</p>}
              <a href="#reviews" className="mt-1.5 inline-block hover:opacity-80">
                <RatingBadge rating={ratings[business.id]} />
              </a>
            </div>
            {canEdit && (
              <Link
                href={`/business/${business.id}/edit`}
                className="self-start rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 sm:self-center"
              >
                Edit listing
              </Link>
            )}
          </div>

          {/* Contact buttons: big and thumb-friendly, because most visitors are on phones. */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {business.phone && (
              <a
                href={telLink(business.phone)}
                className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {formatKenyanPhone(business.phone)}
              </a>
            )}
            {business.whatsapp && (
              <a
                href={whatsappLink(business.whatsapp, greeting)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            )}
          </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="space-y-6 md:col-span-2">
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">About</h2>
              <p className="mt-3 whitespace-pre-line text-gray-700">{business.description}</p>
            </section>

            {events.length > 0 && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">Upcoming events</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {events.map((e) => (
                    <li key={e.id}>
                      <EventCard event={e} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {services.length > 0 && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">Services</h2>
                  {serviceCount > services.length && (
                    <Link href={`/services?business=${business.slug}`} className="text-sm font-semibold text-brand hover:underline">
                      See all {serviceCount} →
                    </Link>
                  )}
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {services.map((s) => (
                    <li key={s.id}>
                      <ServiceCard service={s} showBusiness={false} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {products.length > 0 && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">Products</h2>
                  {productCount > products.length && (
                    <Link href={`/products?business=${business.slug}`} className="text-sm font-semibold text-brand hover:underline">
                      See all {productCount} →
                    </Link>
                  )}
                </div>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {products.map((p) => (
                    <li key={p.id}>
                      <ProductCard product={p} showBusiness={false} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {business.photos.length > 0 && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">Photos</h2>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {business.photos.map((photo, i) => (
                    <li key={photo.id} className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
                      <Image src={photo.url} alt={photo.caption ?? `${business.name} photo ${i + 1}`} fill sizes="(min-width: 768px) 180px, 50vw" className="object-cover" />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <ReviewsSection business={business} session={session} isMember={Boolean(membership)} canEdit={canEdit} />
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">
                {business.locations.length > 1 ? "Branches" : "Location"}
              </h2>
              <ul className="mt-3 space-y-3">
                {business.locations.map((loc) => (
                  <li key={loc.id} className="flex gap-2 text-sm text-gray-700">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>
                      {loc.address && <span className="block">{loc.address}</span>}
                      <span className="font-medium">{loc.town.name}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {business.email && (
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">Email</h2>
                <a href={`mailto:${business.email}`} className="mt-3 flex items-center gap-2 break-all text-sm text-brand hover:underline">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {business.email}
                </a>
              </section>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}