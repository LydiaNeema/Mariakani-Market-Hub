// Guards for pages and server actions.
// Always check permissions on the server: anything in the browser can be faked.
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";

// Logged-in users only. Others are sent to the login page and back afterwards.
export async function requireUser(returnTo = "/account") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return session.user;
}

// Admins only. Everyone else gets a 404, so admin pages stay hidden.
export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.user.role !== "admin") notFound();
  return session.user;
}