import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import BusinessForm from "@/components/business/BusinessForm";
import ImageUpload from "@/components/business/ImageUpload";
import StatusBadge from "@/components/business/StatusBadge";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { formatKenyanPhone } from "@/lib/contact";
import { deleteBusinessPhoto, removeBusinessImage, updateBusiness } from "./actions";

export const metadata = { title: "Edit business · Marketplace" };

const MAX_GALLERY_PHOTOS = 8;

function RemoveButton({ action, fields, label = "Remove" }) {
  return (
    <form action={action}>
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className="text-sm font-medium text-red-600 hover:underline">
        {label}
      </button>
    </form>
  );
}

export default async function EditBusinessPage({ params }) {
  const { id } = await params;
  const { business } = await requireBusinessEditor(id, `/business/${id}/edit`);

  const [details, towns, categories] = await Promise.all([
    prisma.business.findUnique({
      where: { id: business.id },
      include: {
        locations: { where: { isPrimary: true }, take: 1 },
        photos: { orderBy: { position: "asc" } },
      },
    }),
    prisma.town.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({
      where: { type: "BUSINESS", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const primary = details.locations[0];
  const initialValues = {
    name: details.name,
    categoryId: details.categoryId ?? "",
    description: details.description ?? "",
    townId: primary?.townId ?? "",
    address: primary?.address ?? "",
    phone: formatKenyanPhone(details.phone ?? ""),
    whatsapp: details.whatsapp && details.whatsapp !== details.phone ? formatKenyanPhone(details.whatsapp) : "",
    email: details.email ?? "",
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/account" className="text-sm text-gray-500 hover:text-brand">← My account</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-900">Edit {details.name}</h1>
          <StatusBadge status={details.status} />
        </div>
        <p className="mt-2 text-sm">
          <Link href={`/businesses/${details.slug}`} className="font-semibold text-brand hover:underline">
            View your public page →
          </Link>
          <span className="mx-2 text-gray-300">·</span>
          <Link href={`/business/${details.id}/products`} className="font-semibold text-brand hover:underline">
            Manage products →
          </Link>
          <span className="mx-2 text-gray-300">·</span>
          <Link href={`/business/${details.id}/services`} className="font-semibold text-brand hover:underline">
            Manage services →
          </Link>
          <span className="mx-2 text-gray-300">·</span>
          <Link href={`/business/${details.id}/events`} className="font-semibold text-brand hover:underline">
            Manage events →
          </Link>
        </p>

        {/* PHOTOS */}
        <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900">Photos</h2>
          <p className="mt-1 text-sm text-gray-600">
            Clear photos help customers trust you. JPG, PNG or WebP; we resize them for you.
          </p>

          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="font-medium text-gray-900">Logo</h3>
              <div className="relative mt-3 h-24 w-24 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                {details.logoUrl ? (
                  <Image src={details.logoUrl} alt="Current logo" fill sizes="96px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-gray-400">No logo</span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-4">
                <ImageUpload businessId={details.id} kind="logo" label={details.logoUrl ? "Change logo" : "Upload logo"} />
                {details.logoUrl && <RemoveButton action={removeBusinessImage} fields={{ businessId: details.id, kind: "logo" }} />}
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900">Cover photo</h3>
              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                {details.coverUrl ? (
                  <Image src={details.coverUrl} alt="Current cover photo" fill sizes="(min-width: 640px) 320px, 100vw" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-gray-400">No cover photo</span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-4">
                <ImageUpload businessId={details.id} kind="cover" label={details.coverUrl ? "Change cover" : "Upload cover"} />
                {details.coverUrl && <RemoveButton action={removeBusinessImage} fields={{ businessId: details.id, kind: "cover" }} />}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-medium text-gray-900">
                Gallery <span className="font-normal text-gray-500">({details.photos.length}/{MAX_GALLERY_PHOTOS})</span>
              </h3>
              <ImageUpload
                businessId={details.id}
                kind="gallery"
                label="Add photo"
                disabled={details.photos.length >= MAX_GALLERY_PHOTOS}
              />
            </div>
            {details.photos.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500">Show your shop, products or work. Up to {MAX_GALLERY_PHOTOS} photos.</p>
            ) : (
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {details.photos.map((photo, i) => (
                  <li key={photo.id}>
                    <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-200">
                      <Image src={photo.url} alt={`Gallery photo ${i + 1}`} fill sizes="(min-width: 640px) 160px, 50vw" className="object-cover" />
                    </div>
                    <div className="mt-1.5">
                      <RemoveButton action={deleteBusinessPhoto} fields={{ photoId: photo.id }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* DETAILS */}
        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">Details</h2>
          <BusinessForm
            towns={towns}
            categories={categories}
            action={updateBusiness.bind(null, details.id)}
            initialValues={initialValues}
            submitLabel="Save changes"
            pendingLabel="Saving…"
          />
        </section>
      </div>
    </main>
  );
}