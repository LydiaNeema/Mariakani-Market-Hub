import Image from "next/image";
import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import Navbar from "@/components/Navbar";
import ImageUpload from "@/components/business/ImageUpload";
import ProductStatusBadge from "@/components/product/ProductStatusBadge";
import ServiceForm from "@/components/service/ServiceForm";
import { prisma } from "@/lib/prisma";
import { requireServiceEditor } from "@/lib/permissions";
import { centsToInput } from "@/lib/money";
import { deleteService, deleteServiceImage, updateService, uploadServiceImage } from "../../actions";

export const metadata = { title: "Edit service · Marketplace" };

const MAX_SERVICE_PHOTOS = 6;

export default async function EditServicePage({ params, searchParams }) {
  const { id, serviceId } = await params;
  const { created } = await searchParams;
  const { business, service } = await requireServiceEditor(id, serviceId, `/business/${id}/services/${serviceId}/edit`);

  const [images, categories] = await Promise.all([
    prisma.serviceImage.findMany({ where: { serviceId: service.id }, orderBy: { position: "asc" } }),
    prisma.category.findMany({
      where: { type: "SERVICE", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const isPublic = service.status === "PUBLISHED" && business.status === "APPROVED";

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href={`/business/${business.id}/services`} className="text-sm text-gray-500 hover:text-brand">← Services</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">{service.name}</h1>
          <ProductStatusBadge status={service.status} />
        </div>
        {isPublic && (
          <p className="mt-2 text-sm">
            <Link href={`/businesses/${business.slug}/services/${service.slug}`} className="font-semibold text-brand hover:underline">
              View public page →
            </Link>
          </p>
        )}

        {created && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Service saved. Add photos of your work: customers choose providers by what they can see.
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">
              Photos <span className="font-normal text-gray-500">({images.length}/{MAX_SERVICE_PHOTOS})</span>
            </h2>
            <ImageUpload
              inputId="upload-service-photo"
              label="Add photo"
              action={uploadServiceImage}
              fields={{ businessId: business.id, serviceId: service.id }}
              maxSize={1600}
              disabled={images.length >= MAX_SERVICE_PHOTOS}
            />
          </div>
          {images.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">Show examples of your work. The first photo appears on service cards.</p>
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
                  <form action={deleteServiceImage} className="mt-1.5">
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
          <ServiceForm
            action={updateService.bind(null, business.id, service.id)}
            categories={categories}
            initialValues={{
              name: service.name,
              categoryId: service.categoryId ?? "",
              description: service.description ?? "",
              price: centsToInput(service.priceCents),
              priceNote: service.priceNote ?? "",
              status: service.status,
            }}
            submitLabel="Save changes"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </section>

        <section className="mt-6 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Delete service</h2>
          <p className="mt-1 text-sm text-gray-600">
            This removes the service and its photos for good. To pause it, set it to “Hidden” instead.
          </p>
          <form action={deleteService} className="mt-4">
            <input type="hidden" name="businessId" value={business.id} />
            <input type="hidden" name="serviceId" value={service.id} />
            <ConfirmButton
              message={`Delete “${service.name}” and its photos? This can't be undone.`}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Delete service
            </ConfirmButton>
          </form>
        </section>
      </div>
    </main>
  );
}
