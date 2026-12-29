import Link from "next/link";
import Navbar from "@/components/Navbar";
import EventForm from "@/components/event/EventForm";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { createEvent } from "../actions";

export const metadata = { title: "Create event · Marketplace" };

export default async function NewEventPage({ params }) {
  const { id } = await params;
  const { business } = await requireBusinessEditor(id, `/business/${id}/events/new`);
  const [categories, towns] = await Promise.all([
    prisma.category.findMany({ where: { type: "EVENT", parentId: null }, orderBy: { position: "asc" }, select: { id: true, name: true } }),
    prisma.town.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href={`/business/${business.id}/events`} className="text-sm text-gray-500 hover:text-brand">← Events</Link>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Create an event</h1>
        <p className="mt-1 text-gray-600">Next you&apos;ll add the poster and ticket types (Early Bird, Regular, VIP…).</p>
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <EventForm
            action={createEvent.bind(null, business.id)}
            categories={categories}
            towns={towns}
            initialValues={{ status: "DRAFT" }}
            submitLabel="Save and continue"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </div>
      </div>
    </main>
  );
}
