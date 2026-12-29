import Link from "next/link";
import Navbar from "@/components/Navbar";
import ServiceForm from "@/components/service/ServiceForm";
import { prisma } from "@/lib/prisma";
import { requireBusinessEditor } from "@/lib/permissions";
import { createService } from "../actions";

export const metadata = { title: "Add service · Marketplace" };

export default async function NewServicePage({ params }) {
  const { id } = await params;
  const { business } = await requireBusinessEditor(id, `/business/${id}/services/new`);
  const categories = await prisma.category.findMany({
    where: { type: "SERVICE", parentId: null },
    orderBy: { position: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href={`/business/${business.id}/services`} className="text-sm text-gray-500 hover:text-brand">← Services</Link>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Add a service</h1>
        <p className="mt-1 text-gray-600">You can add photos of your work on the next screen.</p>
        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <ServiceForm
            action={createService.bind(null, business.id)}
            categories={categories}
            initialValues={{ status: "PUBLISHED", priceNote: "" }}
            submitLabel="Save and add photos"
            pendingLabel="Saving…"
            businessApproved={business.status === "APPROVED"}
          />
        </div>
      </div>
    </main>
  );
}
