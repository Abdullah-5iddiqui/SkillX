import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().default("mongodb://127.0.0.1:27017/skillx"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters").default("skillx-sukkur-iba-secret-key-2026-auth"),
  QR_HMAC_SECRET: z.string().min(16, "QR_HMAC_SECRET must be at least 16 characters").default("skillx-sukkur-iba-qr-hmac-secret-2026"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z.string().optional().default("*"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default("SkillX <no-reply@iba-suk.edu.pk>")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.format());
  throw new Error("Invalid environment configuration");
}

if (
  parsed.data.NODE_ENV === "production" &&
  (parsed.data.JWT_SECRET === "skillx-sukkur-iba-secret-key-2026-auth" ||
    parsed.data.QR_HMAC_SECRET === "skillx-sukkur-iba-qr-hmac-secret-2026")
) {
  throw new Error("Production environment requires explicit JWT_SECRET and QR_HMAC_SECRET");
}

export const env = parsed.data;
