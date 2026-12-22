// Works out which town the visitor is browsing, on the server.
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { DEFAULT_TOWN, TOWN_COOKIE } from "@/lib/locations";

export async function getCurrentTown() {
  const chosen = (await cookies()).get(TOWN_COOKIE)?.value;

  // Only trust the cookie if it names a town that is live in the database.
  if (chosen) {
    const town = await prisma.town.findFirst({ where: { slug: chosen, isActive: true } });
    if (town) return town;
  }

  return (
    (await prisma.town.findFirst({ where: { slug: DEFAULT_TOWN, isActive: true } })) ??
    (await prisma.town.findFirst({ where: { isActive: true }, orderBy: { name: "asc" } }))
  );
}