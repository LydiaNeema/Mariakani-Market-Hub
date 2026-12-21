// Fills the database with the starting towns and categories.
// Safe to run more than once: existing rows are updated, not duplicated.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/index.js";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const towns = [
  { slug: "mariakani", name: "Mariakani", county: "Kilifi", isActive: true },
  { slug: "mazeras", name: "Mazeras", county: "Kilifi", isActive: false },
  { slug: "mombasa", name: "Mombasa", county: "Mombasa", isActive: false },
  { slug: "kilifi", name: "Kilifi", county: "Kilifi", isActive: false },
];

const categories = {
  BUSINESS: [
    "Shops & Retail", "Restaurants & Food", "Hotels & Lodging", "Beauty & Salons",
    "Entertainment & Clubs", "Professional Services", "Health & Pharmacy",
    "Transport", "Construction & Hardware", "Agriculture & Livestock",
  ],
  PRODUCT: [
    "Groceries", "Food & Drinks", "Fashion & Clothing", "Phones & Electronics",
    "Home & Kitchen", "Hardware & Building", "Beauty & Personal Care",
    "Agriculture & Livestock",
  ],
  SERVICE: [
    "Beauty & Salon", "Photography & Video", "Catering", "Event Planning",
    "Construction & Repairs", "Transport & Delivery", "Cleaning",
    "Professional Services",
  ],
  EVENT: [
    "Music & Concerts", "Club Nights", "Live Performances", "Church & Faith",
    "Conferences & Talks", "Workshops & Training", "Business & Networking",
    "Community",
  ],
};

const slugify = (text) =>
  text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  for (const town of towns) {
    await prisma.town.upsert({ where: { slug: town.slug }, update: town, create: town });
  }

  for (const [type, names] of Object.entries(categories)) {
    for (const [position, name] of names.entries()) {
      const slug = slugify(name);
      await prisma.category.upsert({
        where: { type_slug: { type, slug } },
        update: { name, position },
        create: { type, slug, name, position },
      });
    }
  }

  const [townCount, categoryCount] = await Promise.all([
    prisma.town.count(),
    prisma.category.count(),
  ]);
  console.log(`Seeded ${townCount} towns and ${categoryCount} categories.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());