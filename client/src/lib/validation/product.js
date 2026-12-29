// Checks the product form on the server. Returns { data } or { errors }.
import { parseKesToCents } from "@/lib/money";

const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const text = (formData, key) => String(formData.get(key) ?? "").trim();

export function validateProductForm(formData) {
  const values = {
    name: text(formData, "name"),
    categoryId: text(formData, "categoryId"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    stockQuantity: text(formData, "stockQuantity"),
    inStock: formData.get("inStock") === "on",
    status: text(formData, "status") || "DRAFT",
  };
  const errors = {};

  if (values.name.length < 2 || values.name.length > 100) errors.name = "Product name must be 2 to 100 characters.";
  if (!values.categoryId) errors.categoryId = "Choose a category.";
  if (values.description.length > 2000) errors.description = "Keep the description under 2,000 characters.";

  const price = parseKesToCents(values.price);
  if (price.error) errors.price = price.error;

  let stockQuantity = null;
  if (values.stockQuantity !== "") {
    if (!/^\d+$/.test(values.stockQuantity) || Number(values.stockQuantity) > 1_000_000)
      errors.stockQuantity = "Enter a whole number, or leave it empty.";
    else stockQuantity = Number(values.stockQuantity);
  }

  if (!STATUSES.includes(values.status)) errors.status = "Choose a status.";

  if (Object.keys(errors).length > 0) return { errors, values };

  return {
    values,
    data: {
      name: values.name,
      categoryId: values.categoryId,
      description: values.description || null,
      priceCents: price.cents,
      stockQuantity,
      // Zero stock always means out of stock, whatever the checkbox says.
      inStock: stockQuantity === 0 ? false : values.inStock,
      status: values.status,
    },
  };
}
