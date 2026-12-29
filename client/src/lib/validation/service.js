// Checks the service form on the server. Returns { data } or { errors }.
import { parseKesToCents } from "@/lib/money";

// How a price should be read. Stored as text, but only these values are allowed.
export const PRICE_NOTES = {
  "": "Fixed price",
  from: "Starting from",
  "per hour": "Per hour",
  "per day": "Per day",
  "per person": "Per person",
  "per event": "Per event",
  negotiable: "Negotiable",
};

const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const text = (formData, key) => String(formData.get(key) ?? "").trim();

export function validateServiceForm(formData) {
  const values = {
    name: text(formData, "name"),
    categoryId: text(formData, "categoryId"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    priceNote: text(formData, "priceNote"),
    status: text(formData, "status") || "DRAFT",
  };
  const errors = {};

  if (values.name.length < 2 || values.name.length > 100) errors.name = "Service name must be 2 to 100 characters.";
  if (!values.categoryId) errors.categoryId = "Choose a category.";
  if (values.description.length < 20) errors.description = "Describe the service (at least 20 characters).";
  else if (values.description.length > 2000) errors.description = "Keep the description under 2,000 characters.";

  const price = parseKesToCents(values.price);
  if (price.error) errors.price = price.error;
  if (!(values.priceNote in PRICE_NOTES)) errors.priceNote = "Choose how the price works.";
  if (!STATUSES.includes(values.status)) errors.status = "Choose a status.";

  if (Object.keys(errors).length > 0) return { errors, values };

  return {
    values,
    data: {
      name: values.name,
      categoryId: values.categoryId,
      description: values.description,
      priceCents: price.cents,
      priceNote: values.priceNote || null,
      status: values.status,
    },
  };
}
