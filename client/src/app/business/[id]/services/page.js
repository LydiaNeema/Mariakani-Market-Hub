import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductStatusBadge from "@/components/product/ProductStatusBadge";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { formatServicePrice } from "@/lib/money";

export const metadata = { title: "Services · Marketplace" };

export default async function ManageServicesPage({ params, searchParams }) {
  const { id } = await params;
  const { deleted } = await searchParams;
  const { business } = await requireBusinessEditor(id, `/business/${id}/services`);

  const services = await prisma.service.findMany({
    where: { businessId: business.id },
    orderBy: { updatedAt: "desc" },
    include: { images: { orderBy: { position: "asc" }, take: 1 }, category: { select: { name: true } } },
  });

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/account" className="text-sm text-gray-500 hover:text-brand">← My account</Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Services</h1>
            <p className="mt-1 text-gray-600">{business.name}</p>
          </div>
          <Link href={`/business/${business.id}/services/new`} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            + Add service
          </Link>
        </div>

        {deleted && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Service deleted.
          </div>
        )}
        {business.status !== "APPROVED" && (
          <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Your business is still being reviewed. You can add services now; customers will see the
            published ones once it is approved.
          </p>
        )}

        {services.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
            <p className="mt-3 text-lg font-semibold text-gray-900">No services yet</p>
            <p className="mt-1 text-gray-600">Salons, photographers, caterers, fundis: list what you offer and your prices.</p>
          </div>
        ) : (
          <ul className="mt-8 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-sm">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/business/${business.id}/services/${s.id}/edit`} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {s.images[0] ? (
                      <Image src={s.images[0].url} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <Sparkles className="m-auto h-full w-6 text-gray-300" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900">{s.name}</p>
                    <p className="text-sm text-gray-600">
                      {formatServicePrice(s.priceCents, s.priceNote)} · {s.category?.name}
                    </p>
                  </div>
                  <ProductStatusBadge status={s.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
