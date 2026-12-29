// Event times. A date picker gives "2027-01-10T18:00" with no time zone, so we
// treat every event time as Kenya time (East Africa Time, UTC+3, no daylight
// saving). Stored in the database as an exact moment (UTC).
// When Marketplace expands beyond East Africa, store a time zone per town.

export const TIME_ZONE = "Africa/Nairobi";
const OFFSET = "+03:00";

// "2027-01-10T18:00" (Kenya time) -> Date, or null if invalid.
export function parseKenyaDateTime(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value ?? "")) return null;
  const date = new Date(`${value}:00${OFFSET}`);
  // Reject impossible dates: JavaScript turns "30 Feb" into "2 Mar" silently,
  // so convert back and check we get exactly what was typed.
  if (Number.isNaN(date.getTime()) || toKenyaInput(date) !== value) return null;
  return date;
}

// Date -> "2027-01-10T18:00" in Kenya time (to refill a date picker).
export function toKenyaInput(date) {
  if (!date) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(date).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

const dayFmt = new Intl.DateTimeFormat("en-KE", { timeZone: TIME_ZONE, weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-KE", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit", hour12: true });
const sameDay = (a, b) => toKenyaInput(a).slice(0, 10) === toKenyaInput(b).slice(0, 10);

// "Sun, 10 Jan 2027 · 6:00 pm – 11:00 pm" (or two dates if it runs overnight)
export function formatEventWhen(startsAt, endsAt) {
  const start = `${dayFmt.format(startsAt)} · ${timeFmt.format(startsAt)}`;
  if (!endsAt) return start;
  return sameDay(startsAt, endsAt)
    ? `${start} – ${timeFmt.format(endsAt)}`
    : `${start} – ${dayFmt.format(endsAt)} · ${timeFmt.format(endsAt)}`;
}

// Short date badge parts for cards: { month: "JAN", day: "10" }
export function dateBadge(date) {
  const [, month, day] = toKenyaInput(date).slice(0, 10).split("-");
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return { month: months[Number(month) - 1], day: String(Number(day)) };
}

// Midnight at the start of today, Kenya time.
export function startOfTodayKenya(now = new Date()) {
  return parseKenyaDateTime(`${toKenyaInput(now).slice(0, 10)}T00:00`);
}

// An event has ended once its end (or, without one, its start) is in the past.
export function hasEnded(event, now = new Date()) {
  return (event.endsAt ?? event.startsAt) < now;
}
