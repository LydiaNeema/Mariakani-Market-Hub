// Give an existing account the "admin" role.
// Usage: npm run make-admin -- you@example.com
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/index.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- you@example.com");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account found for ${email}. Register on the website first.`);
    process.exitCode = 1;
  } else if (user.role === "admin") {
    console.log(`${user.name} (${email}) is already an admin.`);
  } else {
    await prisma.user.update({ where: { email }, data: { role: "admin" } });
    console.log(`Done: ${user.name} (${email}) is now an admin.`);
  }
} finally {
  await prisma.$disconnect();
}