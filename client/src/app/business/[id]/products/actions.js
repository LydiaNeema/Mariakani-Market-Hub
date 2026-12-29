"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor, requireProductEditor } from "@/lib/permissions";
import { uniqueProductSlug } from "@/lib/slug";
import { deleteImage, saveImage } from "@/lib/storage";
import { checkImage } from "@/lib/validation/image";
import { validateProductForm } from "@/lib/validation/product";

const MAX_PRODUCTS_PER_BUSINESS = 200;
const MAX_PRODUCT_PHOTOS = 6;

function refresh(business, product) {
  revalidatePath(`/business/${business.id}/products`);
  if (product) revalidatePath(`/business/${business.id}/products/${product.id}/edit`);
  revalidatePath(`/businesses/${business.slug}`);
  revalidatePath("/products");
}

async function checkCategory(categoryId) {
  return prisma.category.findFirst({ where: { id: categoryId, type: "PRODUCT" } });
}

export async function createProduct(businessId, prevState, formData) {
  const { business } = await requireBusinessEditor(businessId);

  const { data, errors, values } = validateProductForm(formData);
  if (errors) return { errors, values };
  if (!(await checkCategory(data.categoryId)))
    return { errors: { categoryId: "Choose one of the listed categories." }, values };

  const count = await prisma.product.count({ where: { businessId: business.id } });
  if (count >= MAX_PRODUCTS_PER_BUSINESS)
    return { formError: `You can list up to ${MAX_PRODUCTS_PER_BUSINESS} products for now.`, values };

  let product;
  try {
    product = await prisma.product.create({
      data: { ...data, businessId: business.id, slug: await uniqueProductSlug(prisma, business.id, data.name) },
    });
  } catch (error) {
    console.error("createProduct failed:", error);
    return { formError: "We couldn't save this product. Please try again.", values };
  }

  refresh(business, product);
  // Go straight to the edit page so the owner can add photos.
  redirect(`/business/${business.id}/products/${product.id}/edit?created=1`);
}

export async function updateProduct(businessId, productId, prevState, formData) {
  const { business, product } = await requireProductEditor(businessId, productId);

  const { data, errors, values } = validateProductForm(formData);
  if (errors) return { errors, values };
  if (!(await checkCategory(data.categoryId)))
    return { errors: { categoryId: "Choose one of the listed categories." }, values };

  try {
    // The slug stays the same after renaming, so shared links keep working.
    await prisma.product.update({ where: { id: product.id }, data });
  } catch (error) {
    console.error("updateProduct failed:", error);
    return { formError: "We couldn't save your changes. Please try again.", values };
  }

  refresh(business, product);
  return { saved: true, values };
}

export async function deleteProduct(formData) {
  const { business, product } = await requireProductEditor(formData.get("businessId"), formData.get("productId"));
  const images = await prisma.productImage.findMany({ where: { productId: product.id } });

  await prisma.product.delete({ where: { id: product.id } }); // images rows go too (onDelete: Cascade)
  await Promise.all(images.map((img) => deleteImage(img.url)));

  refresh(business);
  redirect(`/business/${business.id}/products?deleted=1`);
}

export async function uploadProductImage(formData) {
  const { business, product } = await requireProductEditor(formData.get("businessId"), formData.get("productId"));

  const file = formData.get("file");
  const problem = await checkImage(file);
  if (problem) return { error: problem };

  const count = await prisma.productImage.count({ where: { productId: product.id } });
  if (count >= MAX_PRODUCT_PHOTOS)
    return { error: `You can add up to ${MAX_PRODUCT_PHOTOS} photos per product. Remove one first.` };

  const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
  let url;
  try {
    url = await saveImage(`products/${product.id}/photo.${extension}`, file);
  } catch (error) {
    console.error("uploadProductImage failed:", error);
    return { error: "Upload failed. Check your connection and try again." };
  }

  await prisma.productImage.create({
    data: { productId: product.id, url, altText: product.name, position: count },
  });

  refresh(business, product);
  return { ok: true };
}

export async function deleteProductImage(formData) {
  const image = await prisma.productImage.findUnique({
    where: { id: String(formData.get("imageId") ?? "") },
    include: { product: { select: { id: true, businessId: true } } },
  });
  if (!image) return;

  // Checked against the image's real product and business, not form values.
  const { business, product } = await requireProductEditor(image.product.businessId, image.product.id);
  await prisma.productImage.delete({ where: { id: image.id } });
  await deleteImage(image.url);
  refresh(business, product);
}
