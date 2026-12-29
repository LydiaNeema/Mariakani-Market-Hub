import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { RatingBadge } from "@/components/review/Stars";

// Coloured circle with the first letter, until businesses can upload logos.
export function BusinessAvatar({ name, size = "md" }) {
  const sizes = { md: "h-12 w-12 text-lg", lg: "h-20 w-20 text-3xl" };
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl bg-brand/10 font-bold text-brand ${sizes[size]}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
}

export default function BusinessCard({ business, rating }) {
  const branch = business.locations[0];

  return (
    <Link
      href={`/businesses/${business.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="flex items-start gap-3">
        {business.logoUrl ? (
  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gray-100">
    <Image src={business.logoUrl} alt="" fill sizes="48px" className="object-cover" />
  </div>
) : (
  <BusinessAvatar name={business.name} />
)}
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-gray-900 group-hover:text-brand">{business.name}</h2>
          {business.category && <p className="text-sm text-gray-500">{business.category.name}</p>}
          {rating !== undefined && <div className="mt-1"><RatingBadge rating={rating} /></div>}
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-sm text-gray-700">{business.description}</p>

      {branch && (
        <p className="mt-auto flex items-center gap-1.5 pt-4 text-sm text-gray-500">
          <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">
            {branch.address ? `${branch.address}, ` : ""}
            {branch.town.name}
          </span>
        </p>
      )}
    </Link>
  );
}