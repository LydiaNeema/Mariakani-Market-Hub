import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { formatServicePrice } from "@/lib/money";

export default function ServiceCard({ service, showBusiness = true }) {
  const image = service.images[0];
  return (
    <Link
      href={`/businesses/${service.business.slug}/services/${service.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="relative aspect-[4/3] bg-gray-100">
        {image ? (
          <Image src={image.url} alt={image.altText ?? service.name} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw" className="object-cover transition group-hover:scale-[1.02]" />
        ) : (
          <Sparkles className="absolute inset-0 m-auto h-10 w-10 text-gray-300" aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-brand">{service.name}</h3>
        <p className="mt-1 font-bold text-gray-900">{formatServicePrice(service.priceCents, service.priceNote)}</p>
        {service.category && <p className="mt-0.5 text-sm text-gray-500">{service.category.name}</p>}
        {showBusiness && <p className="mt-auto truncate pt-2 text-xs text-gray-500">{service.business.name}</p>}
      </div>
    </Link>
  );
}

export const serviceCardSelect = {
  id: true,
  slug: true,
  name: true,
  priceCents: true,
  priceNote: true,
  category: { select: { name: true } },
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, altText: true } },
  business: { select: { slug: true, name: true } },
};
