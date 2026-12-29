// Turn "Mama Amina's Groceries & More" into "mama-aminas-groceries-and-more".
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

// A slug no other business uses yet: "amina-groceries", "amina-groceries-2", ...
export async function uniqueBusinessSlug(prisma, name) {
  const base = slugify(name) || "business";
  const taken = await prisma.business.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const used = new Set(taken.map((b) => b.slug));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
// Product slugs only need to be unique within one business:
// /businesses/tamu-cafe/products/chapati and /businesses/mama-jikoni/products/chapati
export async function uniqueProductSlug(prisma, businessId, name, ignoreId) {
  const base = slugify(name) || "product";
  const taken = await prisma.product.findMany({
    where: { businessId, slug: { startsWith: base }, ...(ignoreId && { NOT: { id: ignoreId } }) },
    select: { slug: true },
  });
  const used = new Set(taken.map((p) => p.slug));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// Service slugs only need to be unique within one business.
export async function uniqueServiceSlug(prisma, businessId, name) {
  const base = slugify(name) || "service";
  const taken = await prisma.service.findMany({
    where: { businessId, slug: { startsWith: base } },
    select: { slug: true },
  });
  const used = new Set(taken.map((s) => s.slug));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// Event slugs are unique across the whole site (/events/new-year-concert-2027).
export async function uniqueEventSlug(prisma, title) {
  const base = slugify(title) || "event";
  const taken = await prisma.event.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } });
  const used = new Set(taken.map((e) => e.slug));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
