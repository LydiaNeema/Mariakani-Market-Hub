import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Package, Phone, Store } from "lucide-react";
import Navbar from "@/components/Navbar";
import ProductStatusBadge from "@/components/product/ProductStatusBadge";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatKes } from "@/lib/money";
import { formatKenyanPhone, telLink, whatsappLink } from "@/lib/contact";

async function getProduct(businessSlug, productSlug) {
  return prisma.product.findFirst({
    where: { slug: productSlug, business: { slug: businessSlug } },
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

const isPublic = (p) => p.status === "PUBLISHED" && p.business.status === "APPROVED";

export async function generateMetadata({ params }) {
  const { slug, productSlug } = await params;
  const product = await getProduct(slug, productSlug);
  if (!product || !isPublic(product)) return { title: "Product not found · Marketplace" };
  return {
    title: `${product.name} · ${product.business.name} · Marketplace`,
    description: product.description?.slice(0, 160) ?? `${product.name} from ${product.business.name}`,
    openGraph: product.images[0] ? { images: [product.images[0].url] } : undefined,
  };
}

export default async function ProductPage({ params }) {
  const { slug, productSlug } = await params;
  const product = await getProduct(slug, productSlug);
  if (!product) notFound();

  // Public when published by an approved business; owners and admins can preview.
  const session = await getSession();
  const membership = product.business.members.find((m) => m.userId === session?.user.id);
  const canEdit = session?.user.role === "admin" || ["OWNER", "MANAGER"].includes(membership?.role);
  if (!isPublic(product) && !canEdit) notFound();

  const { business } = product;
  const [main, ...rest] = product.images;
  const orderMessage = `Hello ${business.name}, I'd like to order "${product.name}" (${formatKes(product.priceCents)}) that I saw on Marketplace. Is it available?`;

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {!isPublic(product) && (
        <div role="status" className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-6 py-3 text-sm text-amber-900">
            <ProductStatusBadge status={product.status} />
            Preview: customers can&apos;t see this product yet.
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-6 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
          <Link href="/products" className="hover:text-brand">Products</Link>
          {product.category && (
            <>
              {" / "}
              <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand">{product.category.name}</Link>
            </>
          )}
        </nav>

        <div className="mt-4 grid gap-8 md:grid-cols-2">
          {/* Photos */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-gray-100 bg-white">
              {main ? (
                <Image src={main.url} alt={main.altText ?? product.name} fill priority sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
              ) : (
                <Package className="absolute inset-0 m-auto h-16 w-16 text-gray-300" aria-hidden="true" />
              )}
            </div>
            {rest.length > 0 && (
              <ul className="mt-3 grid grid-cols-5 gap-2">
                {rest.map((img, i) => (
                  <li key={img.id} className="relative aspect-square overflow-hidden rounded-lg border border-gray-100 bg-white">
                    <Image src={img.url} alt={`${product.name} photo ${i + 2}`} fill sizes="96px" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Details */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{product.name}</h1>
            <p className="mt-2 text-2xl font-bold text-brand">{formatKes(product.priceCents)}</p>
            <p className={`mt-2 text-sm font-semibold ${product.inStock ? "text-green-700" : "text-red-700"}`}>
              {product.inStock
                ? product.stockQuantity != null ? `In stock (${product.stockQuantity} available)` : "In stock"
                : "Out of stock"}
            </p>

            <div className="mt-6 grid gap-3">
              {business.whatsapp && (
                <a href={whatsappLink(business.whatsapp, orderMessage)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Order on WhatsApp
                </a>
              )}
              {business.phone && (
                <a href={telLink(business.phone)} className="flex items-center justify-center gap-2 rounded-lg border border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  Call {formatKenyanPhone(business.phone)}
                </a>
              )}
              {canEdit && (
                <Link href={`/business/${business.id}/products/${product.id}/edit`} className="rounded-lg border border-gray-300 px-5 py-3 text-center font-semibold text-gray-700 hover:bg-gray-50">
                  Edit product
                </Link>
              )}
            </div>

            {product.description && (
              <section className="mt-8">
                <h2 className="text-lg font-semibold text-gray-900">Description</h2>
                <p className="mt-2 whitespace-pre-line text-gray-700">{product.description}</p>
              </section>
            )}

            <Link href={`/businesses/${business.slug}`} className="mt-8 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:border-brand/30">
              <Store className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-xs text-gray-500">Sold by</span>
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
