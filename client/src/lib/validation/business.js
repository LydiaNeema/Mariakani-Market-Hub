// Checks the "List your business" form on the server.
// Returns { data } when valid, or { errors } with a message per field.

const KENYAN_PHONE = /^(?:\+254|254|0)(7|1)(\d{8})$/;

// "0712 345 678" -> "+254712345678" (the format WhatsApp links need).
export function normalizeKenyanPhone(value) {
  const match = value.replace(/[\s-]/g, "").match(KENYAN_PHONE);
  return match ? `+254${match[1]}${match[2]}` : null;
}

const text = (formData, key) => String(formData.get(key) ?? "").trim();

export function validateBusinessForm(formData) {
  const values = {
    name: text(formData, "name"),
    categoryId: text(formData, "categoryId"),
    description: text(formData, "description"),
    townId: text(formData, "townId"),
    address: text(formData, "address"),
    phone: text(formData, "phone"),
    whatsapp: text(formData, "whatsapp"),
    email: text(formData, "email").toLowerCase(),
  };
  const errors = {};

  if (values.name.length < 2 || values.name.length > 80)
    errors.name = "Business name must be 2 to 80 characters.";
  if (!values.categoryId) errors.categoryId = "Choose a category.";
  if (values.description.length < 20)
    errors.description = "Tell customers a bit more (at least 20 characters).";
  else if (values.description.length > 1000)
    errors.description = "Keep the description under 1,000 characters.";
  if (!values.townId) errors.townId = "Choose the town where you operate.";
  if (values.address.length > 200) errors.address = "Keep the address under 200 characters.";

  const phone = normalizeKenyanPhone(values.phone);
  if (!phone) errors.phone = "Enter a Kenyan number like 0712 345 678.";

  let whatsapp = null;
  if (values.whatsapp) {
    whatsapp = normalizeKenyanPhone(values.whatsapp);
    if (!whatsapp) errors.whatsapp = "Enter a Kenyan number like 0712 345 678.";
  }

  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email))
    errors.email = "Enter a valid email address, or leave it empty.";

  if (Object.keys(errors).length > 0) return { errors, values };

  return {
    values,
    data: {
      name: values.name,
      categoryId: values.categoryId,
      description: values.description,
      townId: values.townId,
      address: values.address || null,
      phone,
      whatsapp: whatsapp ?? phone, // default WhatsApp to the main phone
      email: values.email || null,
    },
  };
}