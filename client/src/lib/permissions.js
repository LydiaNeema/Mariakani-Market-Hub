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
// A product of a business the user may edit. The product must really belong
// to that business: a product ID from another shop in the URL gives 404.
export async function requireProductEditor(businessId, productId, returnTo) {
  const { user, business } = await requireBusinessEditor(businessId, returnTo);
  const product = await prisma.product.findFirst({
    where: { id: String(productId), businessId: business.id },
  });
  if (!product) notFound();
  return { user, business, product };
}

// Same idea for services: the service must belong to the business in the URL.
export async function requireServiceEditor(businessId, serviceId, returnTo) {
  const { user, business } = await requireBusinessEditor(businessId, returnTo);
  const service = await prisma.service.findFirst({
    where: { id: String(serviceId), businessId: business.id },
  });
  if (!service) notFound();
  return { user, business, service };
}

// An event organised by a business the user may edit.
export async function requireEventEditor(businessId, eventId, returnTo) {
  const { user, business } = await requireBusinessEditor(businessId, returnTo);
  const event = await prisma.event.findFirst({
    where: { id: String(eventId), businessId: business.id },
  });
  if (!event) notFound();
  return { user, business, event };
}
