import Image from "next/image";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import Navbar from "@/components/Navbar";
import EventStatusBadge from "@/components/event/EventStatusBadge";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { formatEventWhen, hasEnded } from "@/lib/datetime";

export const metadata = { title: "Events · Marketplace" };

function EventRow({ businessId, event }) {
  const ended = hasEnded(event);
  return (
    <li>
      <Link href={`/business/${businessId}/events/${event.id}/edit`} className="flex items-center gap-4 p-4 hover:bg-gray-50">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {event.posterUrl ? (
            <Image src={event.posterUrl} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <CalendarDays className="m-auto h-full w-6 text-gray-300" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-gray-900">{event.title}</p>
          <p className="text-sm text-gray-600">{formatEventWhen(event.startsAt, event.endsAt)}</p>
          <p className="text-xs text-gray-500">
            {event._count.ticketTypes} ticket {event._count.ticketTypes === 1 ? "type" : "types"}
            {ended && " · ended"}
          </p>
        </div>
        <EventStatusBadge status={event.status} />
      </Link>
    </li>
  );
}

export default async function ManageEventsPage({ params, searchParams }) {
  const { id } = await params;
  const { deleted } = await searchParams;
  const { business } = await requireBusinessEditor(id, `/business/${id}/events`);

  const events = await prisma.event.findMany({
    where: { businessId: business.id },
    orderBy: { startsAt: "asc" },
    include: { _count: { select: { ticketTypes: true } } },
  });
  const upcoming = events.filter((e) => !hasEnded(e));
  const past = events.filter((e) => hasEnded(e)).reverse(); // most recent first

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/account" className="text-sm text-gray-500 hover:text-brand">← My account</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Events</h1>
            <p className="mt-1 text-gray-600">{business.name}</p>
          </div>
          <Link href={`/business/${business.id}/events/new`} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            + Create event
          </Link>
        </div>

        {deleted && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">Event deleted.</div>
        )}
        {business.status !== "APPROVED" && (
          <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Your business is still being reviewed. You can prepare events now; published ones appear once it is approved.
          </p>
        )}

        {events.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
            <p className="mt-3 text-lg font-semibold text-gray-900">No events yet</p>
            <p className="mt-1 text-gray-600">Concerts, church events, workshops, club nights: create one and add ticket types.</p>
          </div>
        ) : (
          <>
            <h2 className="mt-8 text-lg font-semibold text-gray-900">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="mt-2 text-sm text-gray-600">No upcoming events.</p>
            ) : (
              <ul className="mt-3 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-sm">
                {upcoming.map((e) => <EventRow key={e.id} businessId={business.id} event={e} />)}
              </ul>
            )}
            {past.length > 0 && (
              <>
                <h2 className="mt-8 text-lg font-semibold text-gray-900">Past</h2>
                <ul className="mt-3 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white opacity-80 shadow-sm">
                  {past.map((e) => <EventRow key={e.id} businessId={business.id} event={e} />)}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
