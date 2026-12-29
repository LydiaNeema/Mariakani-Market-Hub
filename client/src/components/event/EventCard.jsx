import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { dateBadge, formatEventWhen } from "@/lib/datetime";
import { formatKes } from "@/lib/money";

// "From KES 500", "Free", or nothing if no tickets are set up yet.
export function ticketPriceLabel(ticketTypes) {
  if (!ticketTypes?.length) return null;
  const prices = ticketTypes.map((t) => t.priceCents);
  const min = Math.min(...prices);
  if (Math.max(...prices) === 0) return "Free entry";
  return min === 0 ? "Free & paid tickets" : `From ${formatKes(min)}`;
}

export default function EventCard({ event }) {
  const badge = dateBadge(event.startsAt);
  const price = ticketPriceLabel(event.ticketTypes);
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="relative aspect-[4/3] bg-gray-100">
        {event.posterUrl ? (
          <Image src={event.posterUrl} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw" className="object-cover transition group-hover:scale-[1.02]" />
        ) : (
          <CalendarDays className="absolute inset-0 m-auto h-10 w-10 text-gray-300" aria-hidden="true" />
        )}
        <div className="absolute left-3 top-3 rounded-lg bg-white px-2.5 py-1 text-center shadow">
          <span className="block text-[10px] font-bold tracking-wider text-brand">{badge.month}</span>
          <span className="block text-lg font-bold leading-none text-gray-900">{badge.day}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-brand">{event.title}</h3>
        <p className="mt-1 text-sm text-gray-600">{formatEventWhen(event.startsAt, event.endsAt)}</p>
        <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-gray-600">
          <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{event.venueName}, {event.town.name}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {price && <span className="text-sm font-bold text-gray-900">{price}</span>}
          <span className="truncate text-xs text-gray-500">{event.business.name}</span>
        </div>
      </div>
    </Link>
  );
}

export const eventCardSelect = {
  id: true,
  slug: true,
  title: true,
  posterUrl: true,
  startsAt: true,
  endsAt: true,
  venueName: true,
  town: { select: { name: true } },
  business: { select: { name: true } },
  ticketTypes: { select: { priceCents: true } },
};
