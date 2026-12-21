"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";

const ALLOWED = ["APPROVED", "REJECTED", "SUSPENDED", "PENDING"];

// Approve, reject or suspend a business. Admins only.
export async function setBusinessStatus(formData) {
  await requireAdmin(); // checked again here: actions can be called directly

  const businessId = String(formData.get("businessId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!businessId || !ALLOWED.includes(status)) return;

  await prisma.business.update({ where: { id: businessId }, data: { status } });

  revalidatePath("/admin/businesses");
  revalidatePath("/account");
}