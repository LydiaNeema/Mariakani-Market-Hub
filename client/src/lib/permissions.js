// Guards for pages and server actions.
// Always check permissions on the server: anything in the browser can be faked.
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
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

// Owners and managers of a business (and admins) may edit it.
// Returns the business, or shows 404 so others can't tell it exists.
export async function requireBusinessEditor(businessId, returnTo) {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo ?? "/account")}`);
  const { user } = session;

  const business = await prisma.business.findFirst({
    where: {
      id: String(businessId),
      ...(user.role !== "admin" && {
        members: { some: { userId: user.id, role: { in: ["OWNER", "MANAGER"] } } },
      }),
    },
  });
  if (!business) notFound();
  return { user, business };
}