import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { formatKes } from "@/lib/money";

export default function ProductCard({ product, showBusiness = true }) {
  const image = product.images[0];
  return (
    <Link
      href={`/businesses/${product.business.slug}/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="relative aspect-square bg-gray-100">
        {image ? (
          <Image src={image.url} alt={image.altText ?? product.name} fill sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 50vw" className="object-cover transition group-hover:scale-[1.02]" />
        ) : (
          <Package className="absolute inset-0 m-auto h-10 w-10 text-gray-300" aria-hidden="true" />
        )}
        {!product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-red-700">Out of stock</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 group-hover:text-brand sm:text-base">{product.name}</h3>
        <p className="mt-1 font-bold text-gray-900">{formatKes(product.priceCents)}</p>
        {showBusiness && <p className="mt-auto truncate pt-2 text-xs text-gray-500">{product.business.name}</p>}
      </div>
    </Link>
  );
}

// The fields a ProductCard needs. Use it in every product query: `select: productCardSelect`.
export const productCardSelect = {
  id: true,
  slug: true,
  name: true,
  priceCents: true,
  inStock: true,
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, altText: true } },
  business: { select: { slug: true, name: true } },
};
