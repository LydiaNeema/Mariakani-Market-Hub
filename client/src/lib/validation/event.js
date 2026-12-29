// Server-side checks for events and ticket types.
import { parseKesToCents } from "@/lib/money";
import { parseKenyaDateTime } from "@/lib/datetime";

const STATUSES = ["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"];
const text = (formData, key) => String(formData.get(key) ?? "").trim();

// isNew: new events must start in the future; existing ones may be in the past
// (so an organiser can still fix a typo after the event).
export function validateEventForm(formData, { isNew }) {
  const values = {
    title: text(formData, "title"),
    categoryId: text(formData, "categoryId"),
    description: text(formData, "description"),
    townId: text(formData, "townId"),
    venueName: text(formData, "venueName"),
    venueAddress: text(formData, "venueAddress"),
    startsAt: text(formData, "startsAt"),
    endsAt: text(formData, "endsAt"),
    status: text(formData, "status") || "DRAFT",
  };
  const errors = {};

  if (values.title.length < 3 || values.title.length > 120) errors.title = "Event name must be 3 to 120 characters.";
  if (!values.categoryId) errors.categoryId = "Choose a category.";
  if (values.description.length < 20) errors.description = "Tell people about the event (at least 20 characters).";
  else if (values.description.length > 4000) errors.description = "Keep the description under 4,000 characters.";
  if (!values.townId) errors.townId = "Choose the town.";
  if (values.venueName.length < 2 || values.venueName.length > 120) errors.venueName = "Enter the venue name.";
  if (values.venueAddress.length > 200) errors.venueAddress = "Keep the address under 200 characters.";

  const startsAt = parseKenyaDateTime(values.startsAt);
  const endsAt = values.endsAt ? parseKenyaDateTime(values.endsAt) : null;
  if (!startsAt) errors.startsAt = "Choose a valid start date and time.";
  else if (isNew && startsAt < new Date()) errors.startsAt = "The start time must be in the future.";
  if (values.endsAt && !endsAt) errors.endsAt = "Choose a valid end date and time.";
  else if (startsAt && endsAt && endsAt <= startsAt) errors.endsAt = "The end must be after the start.";
  if (!STATUSES.includes(values.status)) errors.status = "Choose a status.";

  if (Object.keys(errors).length > 0) return { errors, values };
  return {
    values,
    data: {
      title: values.title,
      categoryId: values.categoryId,
      description: values.description,
      townId: values.townId,
      venueName: values.venueName,
      venueAddress: values.venueAddress || null,
      startsAt,
      endsAt,
      status: values.status,
    },
  };
}

export function validateTicketTypeForm(formData) {
  const values = {
    name: text(formData, "name"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    quantity: text(formData, "quantity"),
    maxPerOrder: text(formData, "maxPerOrder") || "10",
  };
  const errors = {};

  if (values.name.length < 2 || values.name.length > 40) errors.name = "Name it, e.g. Early Bird, Regular, VIP.";
  if (values.description.length > 200) errors.description = "Keep it under 200 characters.";

  const price = parseKesToCents(values.price || "0");
  if (price.error) errors.price = price.error;

  const quantity = /^\d+$/.test(values.quantity) ? Number(values.quantity) : NaN;
  if (!(quantity >= 1 && quantity <= 100000)) errors.quantity = "Enter how many tickets (1 to 100,000).";

  const maxPerOrder = /^\d+$/.test(values.maxPerOrder) ? Number(values.maxPerOrder) : NaN;
  if (!(maxPerOrder >= 1 && maxPerOrder <= 50)) errors.maxPerOrder = "Between 1 and 50.";
  else if (quantity >= 1 && maxPerOrder > quantity) errors.maxPerOrder = "Can't be more than the tickets available.";

  if (Object.keys(errors).length > 0) return { errors, values };
  return {
    values,
    data: { name: values.name, description: values.description || null, priceCents: price.cents ?? 0, quantity, maxPerOrder },
  };
}
