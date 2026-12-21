"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { uniqueBusinessSlug } from "@/lib/slug";
import { validateBusinessForm } from "@/lib/validation/business";

const MAX_BUSINESSES_PER_USER = 5;

// Runs on the server when the "List your business" form is submitted.
// A server action is a public endpoint, so it checks everything itself.
export async function createBusiness(prevState, formData) {
  const session = await getSession();
  if (!session) redirect("/login?next=/business/new");
  const userId = session.user.id; // from the session, never from the form

  const { data, errors, values } = validateBusinessForm(formData);
  if (errors) return { errors, values };

  // The town and category must exist, be the right kind, and the town must be live.
  const [town, category, ownedCount] = await Promise.all([
    prisma.town.findFirst({ where: { id: data.townId, isActive: true } }),
    prisma.category.findFirst({ where: { id: data.categoryId, type: "BUSINESS" } }),
    prisma.businessMember.count({ where: { userId, role: "OWNER" } }),
  ]);
  if (!town) return { errors: { townId: "Choose one of the listed towns." }, values };
  if (!category) return { errors: { categoryId: "Choose one of the listed categories." }, values };
  if (ownedCount >= MAX_BUSINESSES_PER_USER)
    return { formError: `You can list up to ${MAX_BUSINESSES_PER_USER} businesses for now.`, values };

  try {
    // One nested create = one database transaction: business, owner and
    // first branch are saved together, or not at all.
    await prisma.business.create({
      data: {
        slug: await uniqueBusinessSlug(prisma, data.name),
        name: data.name,
        description: data.description,
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        categoryId: category.id,
        status: "PENDING",
        members: { create: { userId, role: "OWNER" } },
        locations: {
          create: { townId: town.id, address: data.address, isPrimary: true, label: "Main branch" },
        },
      },
    });
  } catch (error) {
    console.error("createBusiness failed:", error);
    return { formError: "We couldn't save your business. Please try again.", values };
  }

  revalidatePath("/account");
  redirect("/account?created=1"); // must stay outside try/catch
}