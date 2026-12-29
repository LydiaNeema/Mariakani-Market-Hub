"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor, requireServiceEditor } from "@/lib/permissions";
import { uniqueServiceSlug } from "@/lib/slug";
import { deleteImage, saveImage } from "@/lib/storage";
import { checkImage } from "@/lib/validation/image";
import { validateServiceForm } from "@/lib/validation/service";

const MAX_SERVICES_PER_BUSINESS = 100;
const MAX_SERVICE_PHOTOS = 6;

function refresh(business, service) {
  revalidatePath(`/business/${business.id}/services`);
  if (service) revalidatePath(`/business/${business.id}/services/${service.id}/edit`);
  revalidatePath(`/businesses/${business.slug}`);
  revalidatePath("/services");
}

async function checkCategory(categoryId) {
  return prisma.category.findFirst({ where: { id: categoryId, type: "SERVICE" } });
}

export async function createService(businessId, prevState, formData) {
  const { business } = await requireBusinessEditor(businessId);

  const { data, errors, values } = validateServiceForm(formData);
  if (errors) return { errors, values };
  if (!(await checkCategory(data.categoryId)))
    return { errors: { categoryId: "Choose one of the listed categories." }, values };

  const count = await prisma.service.count({ where: { businessId: business.id } });
  if (count >= MAX_SERVICES_PER_BUSINESS)
    return { formError: `You can list up to ${MAX_SERVICES_PER_BUSINESS} services for now.`, values };

  let service;
  try {
    service = await prisma.service.create({
      data: { ...data, businessId: business.id, slug: await uniqueServiceSlug(prisma, business.id, data.name) },
    });
  } catch (error) {
    console.error("createService failed:", error);
    return { formError: "We couldn't save this service. Please try again.", values };
  }

  refresh(business, service);
  redirect(`/business/${business.id}/services/${service.id}/edit?created=1`);
}

export async function updateService(businessId, serviceId, prevState, formData) {
  const { business, service } = await requireServiceEditor(businessId, serviceId);

  const { data, errors, values } = validateServiceForm(formData);
  if (errors) return { errors, values };
  if (!(await checkCategory(data.categoryId)))
    return { errors: { categoryId: "Choose one of the listed categories." }, values };

  try {
    await prisma.service.update({ where: { id: service.id }, data });
  } catch (error) {
    console.error("updateService failed:", error);
    return { formError: "We couldn't save your changes. Please try again.", values };
  }

  refresh(business, service);
  return { saved: true, values };
}

export async function deleteService(formData) {
  const { business, service } = await requireServiceEditor(formData.get("businessId"), formData.get("serviceId"));
  const images = await prisma.serviceImage.findMany({ where: { serviceId: service.id } });

  await prisma.service.delete({ where: { id: service.id } });
  await Promise.all(images.map((img) => deleteImage(img.url)));

  refresh(business);
  redirect(`/business/${business.id}/services?deleted=1`);
}

export async function uploadServiceImage(formData) {
  const { business, service } = await requireServiceEditor(formData.get("businessId"), formData.get("serviceId"));

  const file = formData.get("file");
  const problem = await checkImage(file);
  if (problem) return { error: problem };

  const count = await prisma.serviceImage.count({ where: { serviceId: service.id } });
  if (count >= MAX_SERVICE_PHOTOS)
    return { error: `You can add up to ${MAX_SERVICE_PHOTOS} photos per service. Remove one first.` };

  const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
  let url;
  try {
    url = await saveImage(`services/${service.id}/photo.${extension}`, file);
  } catch (error) {
    console.error("uploadServiceImage failed:", error);
    return { error: "Upload failed. Check your connection and try again." };
  }

  await prisma.serviceImage.create({
    data: { serviceId: service.id, url, altText: service.name, position: count },
  });

  refresh(business, service);
  return { ok: true };
}

export async function deleteServiceImage(formData) {
  const image = await prisma.serviceImage.findUnique({
    where: { id: String(formData.get("imageId") ?? "") },
    include: { service: { select: { id: true, businessId: true } } },
  });
  if (!image) return;

  const { business, service } = await requireServiceEditor(image.service.businessId, image.service.id);
  await prisma.serviceImage.delete({ where: { id: image.id } });
  await deleteImage(image.url);
  refresh(business, service);
}
