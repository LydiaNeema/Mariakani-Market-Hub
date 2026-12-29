"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor, requireEventEditor } from "@/lib/permissions";
import { uniqueEventSlug } from "@/lib/slug";
import { deleteImage, saveImage } from "@/lib/storage";
import { checkImage } from "@/lib/validation/image";
import { validateEventForm, validateTicketTypeForm } from "@/lib/validation/event";

const MAX_EVENTS_PER_BUSINESS = 100;
const MAX_TICKET_TYPES = 10;

function refresh(business, event) {
  revalidatePath(`/business/${business.id}/events`);
  if (event) {
    revalidatePath(`/business/${business.id}/events/${event.id}/edit`);
    revalidatePath(`/events/${event.slug}`);
  }
  revalidatePath(`/businesses/${business.slug}`);
  revalidatePath("/events");
}

// The town must be live and the category must be an event category.
async function checkTownAndCategory(data, values) {
  const [town, category] = await Promise.all([
    prisma.town.findFirst({ where: { id: data.townId, isActive: true } }),
    prisma.category.findFirst({ where: { id: data.categoryId, type: "EVENT" } }),
  ]);
  if (!town) return { errors: { townId: "Choose one of the listed towns." }, values };
  if (!category) return { errors: { categoryId: "Choose one of the listed categories." }, values };
  return null;
}

// ── Events ───────────────────────────────────────────────────────────────
export async function createEvent(businessId, prevState, formData) {
  const { business } = await requireBusinessEditor(businessId);

  const { data, errors, values } = validateEventForm(formData, { isNew: true });
  if (errors) return { errors, values };
  const problem = await checkTownAndCategory(data, values);
  if (problem) return problem;

  const count = await prisma.event.count({ where: { businessId: business.id } });
  if (count >= MAX_EVENTS_PER_BUSINESS)
    return { formError: `You can create up to ${MAX_EVENTS_PER_BUSINESS} events for now.`, values };

  let event;
  try {
    event = await prisma.event.create({
      data: { ...data, businessId: business.id, slug: await uniqueEventSlug(prisma, data.title) },
    });
  } catch (error) {
    console.error("createEvent failed:", error);
    return { formError: "We couldn't save this event. Please try again.", values };
  }

  refresh(business, event);
  redirect(`/business/${business.id}/events/${event.id}/edit?created=1`);
}

export async function updateEvent(businessId, eventId, prevState, formData) {
  const { business, event } = await requireEventEditor(businessId, eventId);

  const { data, errors, values } = validateEventForm(formData, { isNew: false });
  if (errors) return { errors, values };
  const problem = await checkTownAndCategory(data, values);
  if (problem) return problem;

  try {
    await prisma.event.update({ where: { id: event.id }, data });
  } catch (error) {
    console.error("updateEvent failed:", error);
    return { formError: "We couldn't save your changes. Please try again.", values };
  }

  refresh(business, event);
  return { saved: true, values };
}

export async function deleteEvent(formData) {
  const { business, event } = await requireEventEditor(formData.get("businessId"), formData.get("eventId"));
  await prisma.event.delete({ where: { id: event.id } }); // ticket types go too (onDelete: Cascade)
  await deleteImage(event.posterUrl);
  refresh(business);
  redirect(`/business/${business.id}/events?deleted=1`);
}

// ── Poster ───────────────────────────────────────────────────────────────
export async function uploadEventPoster(formData) {
  const { business, event } = await requireEventEditor(formData.get("businessId"), formData.get("eventId"));

  const file = formData.get("file");
  const problem = await checkImage(file);
  if (problem) return { error: problem };

  const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
  let url;
  try {
    url = await saveImage(`events/${event.id}/poster.${extension}`, file);
  } catch (error) {
    console.error("uploadEventPoster failed:", error);
    return { error: "Upload failed. Check your connection and try again." };
  }

  await prisma.event.update({ where: { id: event.id }, data: { posterUrl: url } });
  await deleteImage(event.posterUrl); // remove the poster it replaced
  refresh(business, event);
  return { ok: true };
}

export async function removeEventPoster(formData) {
  const { business, event } = await requireEventEditor(formData.get("businessId"), formData.get("eventId"));
  await prisma.event.update({ where: { id: event.id }, data: { posterUrl: null } });
  await deleteImage(event.posterUrl);
  refresh(business, event);
}

// ── Ticket types ─────────────────────────────────────────────────────────
export async function addTicketType(businessId, eventId, prevState, formData) {
  const { business, event } = await requireEventEditor(businessId, eventId);

  const { data, errors, values } = validateTicketTypeForm(formData);
  if (errors) return { errors, values };

  const existing = await prisma.ticketType.count({ where: { eventId: event.id } });
  if (existing >= MAX_TICKET_TYPES) return { formError: `Up to ${MAX_TICKET_TYPES} ticket types per event.`, values };

  await prisma.ticketType.create({ data: { ...data, eventId: event.id, position: existing } });
  refresh(business, event);
  return { added: true, values: {} }; // empty values = clear the form for the next one
}

export async function updateTicketType(businessId, eventId, ticketTypeId, prevState, formData) {
  const { business, event } = await requireEventEditor(businessId, eventId);
  // The ticket type must belong to this event.
  const ticketType = await prisma.ticketType.findFirst({ where: { id: String(ticketTypeId), eventId: event.id } });
  if (!ticketType) return { formError: "This ticket type no longer exists." };

  const { data, errors, values } = validateTicketTypeForm(formData);
  if (errors) return { errors, values };

  await prisma.ticketType.update({ where: { id: ticketType.id }, data });
  refresh(business, event);
  return { saved: true, values };
}

export async function deleteTicketType(formData) {
  const ticketType = await prisma.ticketType.findUnique({
    where: { id: String(formData.get("ticketTypeId") ?? "") },
    include: { event: { select: { id: true, businessId: true } } },
  });
  if (!ticketType) return;
  // Checked against the ticket type's real event and business.
  const { business, event } = await requireEventEditor(ticketType.event.businessId, ticketType.event.id);
  await prisma.ticketType.delete({ where: { id: ticketType.id } });
  refresh(business, event);
}
