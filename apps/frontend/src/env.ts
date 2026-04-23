import { z } from "zod";

const EnvSchema = z.object({
  // URLs
  VITE_BACKEND_URL: z.url(),
});

const parsed = EnvSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error("❌ Invalid frontend environment variables:");
  console.error(parsed.error.issues);
  throw new Error("Missing or invalid frontend environment variables. Check your .env files!");
}

export const ENV = parsed.data;
export type Env = typeof ENV;
