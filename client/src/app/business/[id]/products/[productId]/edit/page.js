import Image from "next/image";
import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import Navbar from "@/components/Navbar";
import ImageUpload from "@/components/business/ImageUpload";
import ProductForm from "@/components/product/ProductForm";
import ProductStatusBadge from "@/components/product/ProductStatusBadge";
import { prisma } from "@/lib/prisma";
import { requireProductEditor } from "@/lib/permissions";
import { centsToInput } from "@/lib/money";
import { deleteProduct, deleteProductImage, updateProduct, uploadProductImage } from "../../actions";

export const metadata = { title: "Edit product · Marketplace" };

const MAX_PRODUCT_PHOTOS = 6;

export default async function EditProductPage({ params, searchParams }) {
  const { id, productId } = await params;
  const { created } = await searchParams;
  const { business, product } = await requireProductEditor(id, productId, `/business/${id}/products/${productId}/edit`);

  const [images, categories] = await Promise.all([
    prisma.productImage.findMany({ where: { productId: product.id }, orderBy: { position: "asc" } }),
    prisma.category.findMany({
      where: { type: "PRODUCT", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const isPublic = product.status === "PUBLISHED" && business.status === "APPROVED";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href={`/business/${business.id}/products`} className="text-sm text-gray-500 hover:text-brand">← Products</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <ProductStatusBadge status={product.status} />
        </div>
        {isPublic && (
          <p className="mt-2 text-sm">
            <Link href={`/businesses/${business.slug}/products/${product.slug}`} className="font-semibold text-brand hover:underline">
              View public page →
            </Link>
          </p>
        )}

        {created && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Product saved. Now add a few photos: listings with photos get far more interest.
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">
              Photos <span className="font-normal text-gray-500">({images.length}/{MAX_PRODUCT_PHOTOS})</span>
            </h2>
            <ImageUpload
              inputId="upload-product-photo"
              label="Add photo"
              action={uploadProductImage}
              fields={{ businessId: business.id, productId: product.id }}
              maxSize={1600}
              disabled={images.length >= MAX_PRODUCT_PHOTOS}
            />
          </div>
          {images.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">The first photo is shown on product cards.</p>
          ) : (
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {images.map((img, i) => (
                <li key={img.id}>
                  <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-200">
                    <Image src={img.url} alt={`Photo ${i + 1}`} fill sizes="(min-width: 640px) 180px, 33vw" className="object-cover" />
                    {i === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 text-xs font-medium text-white">Main</span>
                    )}
                  </div>
                  <form action={deleteProductImage} className="mt-1.5">
                    <input type="hidden" name="imageId" value={img.id} />
                    <button type="submit" className="text-sm font-medium text-red-600 hover:underline">Remove</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">Details</h2>
          <ProductForm
            action={updateProduct.bind(null, business.id, product.id)}
            categories={categories}
            initialValues={{
              name: product.name,
              categoryId: product.categoryId ?? "",
              description: product.description ?? "",
              price: centsToInput(product.priceCents),
              stockQuantity: product.stockQuantity ?? "",
              inStock: product.inStock,
              status: product.status,
            }}
            submitLabel="Save changes"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </section>

        <section className="mt-6 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Delete product</h2>
          <p className="mt-1 text-sm text-gray-600">
            This removes the product and its photos for good. To stop selling it for a while, set it to
            “Hidden” instead.
          </p>
          <form action={deleteProduct} className="mt-4">
            <input type="hidden" name="businessId" value={business.id} />
            <input type="hidden" name="productId" value={product.id} />
            <ConfirmButton
              message={`Delete “${product.name}” and its photos? This can't be undone.`}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Delete product
            </ConfirmButton>
          </form>
        </section>
      </div>
    </main>
  );
}
