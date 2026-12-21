// Every request to /api/auth/* (sign-up, sign-in, sign-out, session)
// is handled by Better Auth.
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);