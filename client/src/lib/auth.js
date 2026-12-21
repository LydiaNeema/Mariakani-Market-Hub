// Server-side authentication setup (Better Auth).
// Docs: https://www.better-auth.com/docs
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      // Optional phone number, collected at sign-up.
      phone: { type: "string", required: false },
    },
  },

  plugins: [
    admin(), // adds user roles ("user" / "admin") and banning
    nextCookies(), // lets server actions set login cookies; must stay last
  ],
});