// Helpers for contact buttons. Phones are stored as "+254712345678".

export function telLink(phone) {
  return `tel:${phone}`;
}

export function whatsappLink(phone, message = "") {
  const digits = phone.replace(/\D/g, ""); // wa.me wants 254712345678
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

// "+254712345678" -> "0712 345 678" (how Kenyans write numbers)
export function formatKenyanPhone(phone) {
  const m = phone?.match(/^\+254(\d{3})(\d{3})(\d{3})$/);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : phone;
}