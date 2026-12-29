import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, MessageCircle, Phone, Store } from "lucide-react";
import Navbar from "@/components/Navbar";
import EventStatusBadge from "@/components/event/EventStatusBadge";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatKes } from "@/lib/money";
import { formatEventWhen, hasEnded } from "@/lib/datetime";
import { formatKenyanPhone, telLink, whatsappLink } from "@/lib/contact";

async function getEvent(slug) {
  return prisma.event.findUnique({
    where: { slug },
    include: {
      town: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      ticketTypes: { orderBy: [{ position: "asc" }, { priceCents: "asc" }] },
      business: {
        select: { id: true, slug: true, name: true, status: true, phone: true, whatsapp: true, members: { select: { userId: true, role: true } } },
      },
    },
  });
}

// Drafts are private. Published, cancelled and completed events can be viewed
// (so shared links keep working and people learn about a cancellation).
const isPublic = (e) => e.status !== "DRAFT" && e.business.status === "APPROVED";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event || !isPublic(event)) return { title: "Event not found · Marketplace" };
  return {
    title: `${event.title} · ${event.town.name} · Marketplace`,
    description: `${formatEventWhen(event.startsAt, event.endsAt)} at ${event.venueName}, ${event.town.name}. ${event.description?.slice(0, 100) ?? ""}`,
    openGraph: event.posterUrl ? { images: [event.posterUrl] } : undefined,
  };
}

export default async function EventPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const session = await getSession();
  const membership = event.business.members.find((m) => m.userId === session?.user.id);
  const canEdit = session?.user.role === "admin" || ["OWNER", "MANAGER"].includes(membership?.role);
  if (!isPublic(event) && !canEdit) notFound();

  const { business } = event;
  const when = formatEventWhen(event.startsAt, event.endsAt);
  const ended = hasEnded(event) || event.status === "COMPLETED";
  const bookable = event.status === "PUBLISHED" && !ended;
  const bookMessage = `Hello ${business.name}, I'd like to book tickets for "${event.title}" (${when}) that I saw on Marketplace. Which tickets are available?`;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {event.status === "DRAFT" && (
        <div role="status" className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-6 py-3 text-sm text-amber-900">
            <EventStatusBadge status={event.status} /> Preview: only you can see this event until it is published.
          </div>
        </div>
      )}
      {event.status === "CANCELLED" && (
        <div role="alert" className="border-b border-red-200 bg-red-50">
          <p className="mx-auto max-w-5xl px-6 py-3 text-sm font-semibold text-red-800">This event has been cancelled by the organiser.</p>
        </div>
      )}
      {event.status !== "CANCELLED" && ended && (
        <div role="status" className="border-b border-gray-200 bg-gray-100">
          <p className="mx-auto max-w-5xl px-6 py-3 text-sm font-medium text-gray-700">This event has ended.</p>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-6 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
          <Link href="/events" className="hover:text-brand">Events</Link>
          {event.category && (
            <>
              {" / "}
              <Link href={`/events?category=${event.category.slug}`} className="hover:text-brand">{event.category.name}</Link>
            </>
          )}
        </nav>

        <div className="mt-4 grid gap-8 md:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gray-100 bg-white md:sticky md:top-24 md:self-start">
            {event.posterUrl ? (
              <Image src={event.posterUrl} alt={`${event.title} poster`} fill priority sizes="(min-width: 768px) 440px, 100vw" className="object-cover" />
            ) : (
              <CalendarDays className="absolute inset-0 m-auto h-16 w-16 text-gray-300" aria-hidden="true" />
            )}
          </div>

          <div>
            <h1 className={`text-2xl font-bold text-gray-900 sm:text-3xl ${event.status === "CANCELLED" ? "line-through decoration-red-400" : ""}`}>{event.title}</h1>
            <ul className="mt-4 space-y-2 text-gray-700">
              <li className="flex gap-2"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{when}</li>
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <span>{event.venueName}{event.venueAddress ? `, ${event.venueAddress}` : ""}, {event.town.name}</span>
              </li>
            </ul>

            <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Tickets</h2>
              {event.ticketTypes.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600">Ticket details coming soon. Contact the organiser for more information.</p>
              ) : (
                <ul className="mt-3 divide-y divide-gray-100">
                  {event.ticketTypes.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-4 py-3">
                      <span>
                        <span className="block font-medium text-gray-900">{t.name}</span>
                        {t.description && <span className="block text-sm text-gray-600">{t.description}</span>}
                      </span>
                      <span className="shrink-0 font-bold text-gray-900">{t.priceCents === 0 ? "Free" : formatKes(t.priceCents)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {bookable && (
                <div className="mt-4 grid gap-3">
                  {business.whatsapp && (
                    <a href={whatsappLink(business.whatsapp, bookMessage)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" /> Book tickets on WhatsApp
                    </a>
                  )}
                  {business.phone && (
                    <a href={telLink(business.phone)} className="flex items-center justify-center gap-2 rounded-lg border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
                      <Phone className="h-5 w-5" aria-hidden="true" /> Call {formatKenyanPhone(business.phone)}
                    </a>
                  )}
                  <p className="text-center text-xs text-gray-500">Online ticket payment with M-Pesa is coming soon.</p>
                </div>
              )}
            </section>

            {canEdit && (
              <Link href={`/business/${business.id}/events/${event.id}/edit`} className="mt-4 block rounded-lg border border-gray-300 px-5 py-3 text-center font-semibold text-gray-700 hover:bg-gray-50">
                Edit event
              </Link>
            )}

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">About this event</h2>
              <p className="mt-2 whitespace-pre-line text-gray-700">{event.description}</p>
            </section>

            <Link href={`/businesses/${business.slug}`} className="mt-8 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:border-brand/30">
              <Store className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-xs text-gray-500">Organised by</span>
                <span className="block truncate font-semibold text-gray-900">{business.name}</span>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
