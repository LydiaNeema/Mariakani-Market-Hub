import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone, Sparkles, Store } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductStatusBadge from "@/components/product/ProductStatusBadge";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatServicePrice } from "@/lib/money";
import { formatKenyanPhone, telLink, whatsappLink } from "@/lib/contact";

async function getService(businessSlug, serviceSlug) {
  return prisma.service.findFirst({
    where: { slug: serviceSlug, business: { slug: businessSlug } },
    include: {
      images: { orderBy: { position: "asc" } },
      category: { select: { name: true, slug: true } },
      business: {
        select: {
          id: true, slug: true, name: true, status: true, phone: true, whatsapp: true,
          members: { select: { userId: true, role: true } },
          locations: { where: { isPrimary: true }, take: 1, select: { address: true, town: { select: { name: true } } } },
        },
      },
    },
  });
}

const isPublic = (s) => s.status === "PUBLISHED" && s.business.status === "APPROVED";

export async function generateMetadata({ params }) {
  const { slug, serviceSlug } = await params;
  const service = await getService(slug, serviceSlug);
  if (!service || !isPublic(service)) return { title: "Service not found · Marketplace" };
  return {
    title: `${service.name} · ${service.business.name} · Marketplace`,
    description: service.description?.slice(0, 160),
    openGraph: service.images[0] ? { images: [service.images[0].url] } : undefined,
  };
}

export default async function ServicePage({ params }) {
  const { slug, serviceSlug } = await params;
  const service = await getService(slug, serviceSlug);
  if (!service) notFound();

  const session = await getSession();
  const membership = service.business.members.find((m) => m.userId === session?.user.id);
  const canEdit = session?.user.role === "admin" || ["OWNER", "MANAGER"].includes(membership?.role);
  if (!isPublic(service) && !canEdit) notFound();

  const { business } = service;
  const price = formatServicePrice(service.priceCents, service.priceNote);
  const [main, ...rest] = service.images;
  const bookMessage = `Hello ${business.name}, I'd like to book "${service.name}" (${price}) that I saw on Marketplace. When are you available?`;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {!isPublic(service) && (
        <div role="status" className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-6 py-3 text-sm text-amber-900">
            <ProductStatusBadge status={service.status} />
            Preview: customers can&apos;t see this service yet.
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-6 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
          <Link href="/services" className="hover:text-brand">Services</Link>
          {service.category && (
            <>
              {" / "}
              <Link href={`/services?category=${service.category.slug}`} className="hover:text-brand">{service.category.name}</Link>
            </>
          )}
        </nav>

        <div className="mt-4 grid gap-8 md:grid-cols-2">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-100 bg-white">
              {main ? (
                <Image src={main.url} alt={main.altText ?? service.name} fill priority sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
              ) : (
                <Sparkles className="absolute inset-0 m-auto h-16 w-16 text-gray-300" aria-hidden="true" />
              )}
            </div>
            {rest.length > 0 && (
              <ul className="mt-3 grid grid-cols-5 gap-2">
                {rest.map((img, i) => (
                  <li key={img.id} className="relative aspect-square overflow-hidden rounded-lg border border-gray-100 bg-white">
                    <Image src={img.url} alt={`${service.name} photo ${i + 2}`} fill sizes="96px" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{service.name}</h1>
            <p className="mt-2 text-2xl font-bold text-brand">{price}</p>

            <div className="mt-6 grid gap-3">
              {business.whatsapp && (
                <a href={whatsappLink(business.whatsapp, bookMessage)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Book on WhatsApp
                </a>
              )}
              {business.phone && (
                <a href={telLink(business.phone)} className="flex items-center justify-center gap-2 rounded-lg border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  Call {formatKenyanPhone(business.phone)}
                </a>
              )}
              {canEdit && (
                <Link href={`/business/${business.id}/services/${service.id}/edit`} className="rounded-lg border border-gray-300 px-5 py-3 text-center font-semibold text-gray-700 hover:bg-gray-50">
                  Edit service
                </Link>
              )}
            </div>

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">About this service</h2>
              <p className="mt-2 whitespace-pre-line text-gray-700">{service.description}</p>
            </section>

            <Link href={`/businesses/${business.slug}`} className="mt-8 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:border-brand/30">
              <Store className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-xs text-gray-500">Offered by</span>
                <span className="block truncate font-semibold text-gray-900">{business.name}</span>
                {business.locations[0] && (
                  <span className="block truncate text-sm text-gray-600">
                    {business.locations[0].address ? `${business.locations[0].address}, ` : ""}
                    {business.locations[0].town.name}
                  </span>
                )}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
