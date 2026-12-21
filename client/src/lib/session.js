// Read the logged-in user on the server (pages, layouts, server actions).
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// Only allow redirects to our own pages, e.g. "/account".
// Blocks "https://evil.com" and "//evil.com" (an "open redirect" attack).
export function safeRedirectPath(path, fallback = "/account") {
  if (typeof path !== "string") return fallback;
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}