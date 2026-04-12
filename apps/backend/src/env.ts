import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]),

  // Server
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default("0.0.0.0"),

  // URLs
  FRONTEND_URL: z.url(),
  BACKEND_URL: z.url(),

  // Database
  MONGODB_URI: z.url(),
  DATABASE_NAME: z.string().default("ViNotes"),

  // Auth
  AUTH_GOOGLE_ID: z.string(),
  AUTH_GOOGLE_SECRET: z.string(),
  BETTER_AUTH_SECRET: z.string().min(32),

  // SMTP for sending emails
  SMTP_HOST: z.string(),
  SMTP_PORT: z.coerce.number().default(465),
  SMTP_EMAIL: z.email(),
  SMTP_EMAIL_PASSWORD: z.string(),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(z.treeifyError(parsed.error));
  console.error(parsed.error.issues);
  process.exit(1);
}

export const ENV = parsed.data;
export type Env = typeof ENV;
