import Link from "next/link";
import Navbar from "@/components/Navbar";
import ProductForm from "@/components/product/ProductForm";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { createProduct } from "../actions";

export const metadata = { title: "Add product · Marketplace" };

export default async function NewProductPage({ params }) {
  const { id } = await params;
  const { business } = await requireBusinessEditor(id, `/business/${id}/products/new`);
  const categories = await prisma.category.findMany({
    where: { type: "PRODUCT", parentId: null },
    orderBy: { position: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href={`/business/${business.id}/products`} className="text-sm text-gray-500 hover:text-brand">← Products</Link>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Add a product</h1>
        <p className="mt-1 text-gray-600">You can add photos on the next screen.</p>
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <ProductForm
            action={createProduct.bind(null, business.id)}
            categories={categories}
            initialValues={{ inStock: true, status: "PUBLISHED" }}
            submitLabel="Save and add photos"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </div>
      </div>
    </main>
  );
}
