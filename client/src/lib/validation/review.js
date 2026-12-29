// Server-side checks for reviews, replies and reports.
const text = (formData, key) => String(formData.get(key) ?? "").trim();

export const REPORT_REASONS = {
  spam: "Spam or advertising",
  offensive: "Offensive or abusive language",
  fake: "Fake or not a real customer",
  personal: "Shares private information",
  other: "Something else",
};

export function validateReviewForm(formData) {
  const values = { rating: text(formData, "rating"), body: text(formData, "body") };
  const errors = {};
  const rating = Number(values.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose 1 to 5 stars.";
  if (values.body && values.body.length < 10) errors.body = "Write a little more (at least 10 characters), or leave it empty.";
  if (values.body.length > 1000) errors.body = "Keep your review under 1,000 characters.";
  if (Object.keys(errors).length > 0) return { errors, values };
  return { values, data: { rating, body: values.body || null } };
}

export function validateReply(formData) {
  const reply = text(formData, "reply");
  if (reply.length < 2 || reply.length > 1000) return { error: "Write a reply of 2 to 1,000 characters." };
  return { reply };
}

export function validateReport(formData) {
  const reason = text(formData, "reason");
  if (!(reason in REPORT_REASONS)) return { error: "Choose a reason." };
  return { reason };
}
