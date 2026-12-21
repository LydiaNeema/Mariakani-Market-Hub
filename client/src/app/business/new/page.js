import Navbar from "@/components/Navbar";
import BusinessForm from "@/components/business/BusinessForm";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/permissions";

export const metadata = { title: "List your business · Marketplace" };

export default async function NewBusinessPage() {
  await requireUser("/business/new");

  const [towns, categories] = await Promise.all([
    prisma.town.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({
      where: { type: "BUSINESS", parentId: null },
      orderBy: { position: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900">List your business</h1>
        <p className="mt-2 text-gray-600">
          Tell customers who you are. Our team reviews every listing before it goes live, usually
          within a day.
        </p>
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <BusinessForm towns={towns} categories={categories} />
        </div>
      </div>
    </main>
  );
}