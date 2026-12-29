// Money is stored as whole cents (KES 1,500.00 = 150000) so sums never
// suffer from floating-point rounding (0.1 + 0.2 !== 0.3 in JavaScript).

const MAX_KES = 10_000_000; // KES 10 million: a sanity limit for one item

// "1,500" or "1500.50" -> 150000 / 150050. Empty -> null ("contact for price").
export function parseKesToCents(input) {
  const text = String(input ?? "").replace(/[,\s]/g, "").replace(/^KES/i, "");
  if (text === "") return { cents: null };
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return { error: "Enter a price like 1500 or 1,500.50." };
  const [shillings, fraction = ""] = text.split(".");
  const cents = Number(shillings) * 100 + Number(fraction.padEnd(2, "0"));
  if (cents > MAX_KES * 100) return { error: "That price is too high." };
  return { cents };
}

// 150000 -> "KES 1,500"; 150050 -> "KES 1,500.50"; null -> "Price on request"
export function formatKes(cents) {
  if (cents == null) return "Price on request";
  const hasCents = cents % 100 !== 0;
  return `KES ${(cents / 100).toLocaleString("en-KE", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

// For refilling a form: 150000 -> "1500"
export function centsToInput(cents) {
  if (cents == null) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

// Service prices: 50000 + "from" -> "From KES 500"; + "per hour" -> "KES 500 per hour".
export function formatServicePrice(cents, note) {
  if (note === "negotiable") return cents == null ? "Price negotiable" : `${formatKes(cents)} (negotiable)`;
  if (cents == null) return "Ask for a quote";
  if (note === "from") return `From ${formatKes(cents)}`;
  return note ? `${formatKes(cents)} ${note}` : formatKes(cents);
}
