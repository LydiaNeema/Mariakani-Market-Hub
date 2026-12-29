"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { deleteImage, saveImage } from "@/lib/storage";
import { validateBusinessForm } from "@/lib/validation/business";
import { checkImage } from "@/lib/validation/image";

const MAX_GALLERY_PHOTOS = 8;

// Refresh every page that shows this business.
function refresh(business) {
  revalidatePath(`/business/${business.id}/edit`);
  revalidatePath(`/businesses/${business.slug}`);
  revalidatePath("/businesses");
  revalidatePath("/account");
}

// ── Details ──────────────────────────────────────────────────────────────
// businessId comes first because the page "binds" it: updateBusiness.bind(null, id).
// We still check permission here, because a bound value can be tampered with.
export async function updateBusiness(businessId, prevState, formData) {
  const { business } = await requireBusinessEditor(businessId);

  const { data, errors, values } = validateBusinessForm(formData);
  if (errors) return { errors, values };

  const [town, category] = await Promise.all([
    prisma.town.findFirst({ where: { id: data.townId, isActive: true } }),
    prisma.category.findFirst({ where: { id: data.categoryId, type: "BUSINESS" } }),
  ]);
  if (!town) return { errors: { townId: "Choose one of the listed towns." }, values };
  if (!category) return { errors: { categoryId: "Choose one of the listed categories." }, values };

  const primary = await prisma.businessLocation.findFirst({
    where: { businessId: business.id, isPrimary: true },
  });

  try {
    // The slug (web address) stays the same even if the name changes,
    // so links people have already shared keep working.
    await prisma.$transaction([
      prisma.business.update({
        where: { id: business.id },
        data: {
          name: data.name,
          description: data.description,
          phone: data.phone,
          whatsapp: data.whatsapp,
          email: data.email,
          categoryId: category.id,
        },
      }),
      primary
        ? prisma.businessLocation.update({
            where: { id: primary.id },
            data: { townId: town.id, address: data.address },
          })
        : prisma.businessLocation.create({
            data: { businessId: business.id, townId: town.id, address: data.address, isPrimary: true, label: "Main branch" },
          }),
    ]);
  } catch (error) {
    console.error("updateBusiness failed:", error);
    return { formError: "We couldn't save your changes. Please try again.", values };
  }

  refresh(business);
  return { saved: true, values };
}

// ── Photos ───────────────────────────────────────────────────────────────
// kind is "logo", "cover" or "gallery".
export async function uploadBusinessImage(formData) {
  const kind = String(formData.get("kind") ?? "");
  if (!["logo", "cover", "gallery"].includes(kind)) return { error: "Unknown photo type." };

  const { business } = await requireBusinessEditor(formData.get("businessId"));

  const file = formData.get("file");
  const problem = await checkImage(file);
  if (problem) return { error: problem };

  if (kind === "gallery") {
    const count = await prisma.businessPhoto.count({ where: { businessId: business.id } });
    if (count >= MAX_GALLERY_PHOTOS)
      return { error: `You can add up to ${MAX_GALLERY_PHOTOS} gallery photos. Remove one first.` };
  }

  const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
  let url;
  try {
    url = await saveImage(`businesses/${business.id}/${kind}.${extension}`, file);
  } catch (error) {
    console.error("uploadBusinessImage failed:", error);
    return { error: "Upload failed. Check your connection and try again." };
  }

  if (kind === "gallery") {
    const last = await prisma.businessPhoto.findFirst({
      where: { businessId: business.id },
      orderBy: { position: "desc" },
    });
    await prisma.businessPhoto.create({
      data: { businessId: business.id, url, position: (last?.position ?? -1) + 1 },
    });
  } else {
    const field = kind === "logo" ? "logoUrl" : "coverUrl";
    await prisma.business.update({ where: { id: business.id }, data: { [field]: url } });
    await deleteImage(business[field]); // remove the photo it replaced
  }

  refresh(business);
  return { ok: true };
}

export async function removeBusinessImage(formData) {
  const kind = String(formData.get("kind") ?? "");
  const field = { logo: "logoUrl", cover: "coverUrl" }[kind];
  if (!field) return;

  const { business } = await requireBusinessEditor(formData.get("businessId"));
  await prisma.business.update({ where: { id: business.id }, data: { [field]: null } });
  await deleteImage(business[field]);
  refresh(business);
}

export async function deleteBusinessPhoto(formData) {
  const photo = await prisma.businessPhoto.findUnique({
    where: { id: String(formData.get("photoId") ?? "") },
  });
  if (!photo) return;

  // Permission is checked against the photo's real business, not a form value.
  const { business } = await requireBusinessEditor(photo.businessId);
  await prisma.businessPhoto.delete({ where: { id: photo.id } });
  await deleteImage(photo.url);
  refresh(business);
}