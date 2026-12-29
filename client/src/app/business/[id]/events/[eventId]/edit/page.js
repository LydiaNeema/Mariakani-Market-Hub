import Image from "next/image";
import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import Navbar from "@/components/Navbar";
import ImageUpload from "@/components/business/ImageUpload";
import EventForm from "@/components/event/EventForm";
import EventStatusBadge from "@/components/event/EventStatusBadge";
import TicketTypeForm from "@/components/event/TicketTypeForm";
import { prisma } from "@/lib/prisma";
import { requireEventEditor } from "@/lib/permissions";
import { centsToInput } from "@/lib/money";
import { toKenyaInput } from "@/lib/datetime";
import {
  addTicketType, deleteEvent, deleteTicketType, removeEventPoster, updateEvent, updateTicketType, uploadEventPoster,
} from "../../actions";

export const metadata = { title: "Edit event · Marketplace" };

export default async function EditEventPage({ params, searchParams }) {
  const { id, eventId } = await params;
  const { created } = await searchParams;
  const { business, event } = await requireEventEditor(id, eventId, `/business/${id}/events/${eventId}/edit`);

  const [ticketTypes, categories, towns] = await Promise.all([
    prisma.ticketType.findMany({ where: { eventId: event.id }, orderBy: { position: "asc" } }),
    prisma.category.findMany({ where: { type: "EVENT", parentId: null }, orderBy: { position: "asc" }, select: { id: true, name: true } }),
    prisma.town.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const ids = { businessId: business.id, eventId: event.id };
  const isPublic = event.status !== "DRAFT" && business.status === "APPROVED";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href={`/business/${business.id}/events`} className="text-sm text-gray-500 hover:text-brand">← Events</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
          <EventStatusBadge status={event.status} />
        </div>
        <p className="mt-2 text-sm">
          <Link href={`/events/${event.slug}`} className="font-semibold text-brand hover:underline">
            {isPublic ? "View public page →" : "Preview event page →"}
          </Link>
        </p>

        {created && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Event saved as a draft. Add a poster and ticket types, then set the status to Published.
          </div>
        )}

        {/* POSTER */}
        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900">Poster</h2>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50 sm:w-64">
              {event.posterUrl ? (
                <Image src={event.posterUrl} alt="Current poster" fill sizes="256px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-xs text-gray-400">No poster yet</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <ImageUpload inputId="upload-event-poster" label={event.posterUrl ? "Change poster" : "Upload poster"} action={uploadEventPoster} fields={ids} maxSize={1600} />
              {event.posterUrl && (
                <form action={removeEventPoster}>
                  <input type="hidden" name="businessId" value={business.id} />
                  <input type="hidden" name="eventId" value={event.id} />
                  <button type="submit" className="text-sm font-medium text-red-600 hover:underline">Remove</button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* TICKET TYPES */}
        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900">Ticket types</h2>
          <p className="mt-1 text-sm text-gray-600">
            For example Early Bird, Regular, VIP and VVIP. Use price 0 for free entry. Online payment comes in a later update;
            for now customers book with you on WhatsApp.
          </p>
          <ul className="mt-5 space-y-5">
            {ticketTypes.map((t) => (
              <li key={t.id} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <TicketTypeForm
                  prefix={`tt-${t.id}`}
                  action={updateTicketType.bind(null, business.id, event.id, t.id)}
                  initialValues={{ name: t.name, price: centsToInput(t.priceCents), quantity: String(t.quantity), maxPerOrder: String(t.maxPerOrder) }}
                  submitLabel="Save"
                />
                <form action={deleteTicketType} className="mt-2">
                  <input type="hidden" name="ticketTypeId" value={t.id} />
                  <ConfirmButton message={`Remove the “${t.name}” ticket type?`} className="text-xs font-medium text-red-600 hover:underline">
                    Remove ticket type
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
          <div className={`${ticketTypes.length ? "mt-6 border-t border-gray-100 pt-6" : "mt-5"}`}>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">Add a ticket type</h3>
            <TicketTypeForm prefix="tt-new" action={addTicketType.bind(null, business.id, event.id)} submitLabel="Add" />
          </div>
        </section>

        {/* DETAILS */}
        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">Details</h2>
          <EventForm
            action={updateEvent.bind(null, business.id, event.id)}
            categories={categories}
            towns={towns}
            initialValues={{
              title: event.title,
              categoryId: event.categoryId ?? "",
              description: event.description ?? "",
              townId: event.townId,
              venueName: event.venueName,
              venueAddress: event.venueAddress ?? "",
              startsAt: toKenyaInput(event.startsAt),
              endsAt: toKenyaInput(event.endsAt),
              status: event.status,
            }}
            submitLabel="Save changes"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </section>

        <section className="mt-6 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Delete event</h2>
          <p className="mt-1 text-sm text-gray-600">
            Removes the event, its ticket types and poster for good. If the event is called off, set the status to
            “Cancelled” instead so people who saw it know.
          </p>
          <form action={deleteEvent} className="mt-4">
            <input type="hidden" name="businessId" value={business.id} />
            <input type="hidden" name="eventId" value={event.id} />
            <ConfirmButton message={`Delete “${event.title}”? This can't be undone.`} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
              Delete event
            </ConfirmButton>
          </form>
        </section>
      </div>
    </main>
  );
}
