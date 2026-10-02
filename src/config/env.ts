import { z } from "zod";

/**
 * Typed, validated environment configuration.
 *
 * Next.js inlines `process.env.NEXT_PUBLIC_*` at build time, so each variable
 * must be referenced statically (not via dynamic indexing).
 *
 * Validation runs once on module import. In development a failure throws with a
 * readable list of problems; in production we degrade gracefully so a missing
 * optional value cannot take the whole app down.
 */

const schema = z.object({
  // Laravel API
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_API_PREFIX: z.string().startsWith("/"),
  NEXT_PUBLIC_SANCTUM_CSRF_PATH: z.string().startsWith("/"),

  // Reverb (Pusher protocol)
  NEXT_PUBLIC_REVERB_APP_KEY: z.string().min(1),
  NEXT_PUBLIC_REVERB_HOST: z.string().min(1),
  NEXT_PUBLIC_REVERB_PORT: z.coerce.number().int().positive(),
  NEXT_PUBLIC_REVERB_SCHEME: z.enum(["http", "https"]),
  NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT: z.string().startsWith("/"),

  // Sentry (optional)
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional().default(""),

  // App metadata
  NEXT_PUBLIC_APP_NAME: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.url(),
});

export type Env = z.infer<typeof schema>;

const raw = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_API_PREFIX: process.env.NEXT_PUBLIC_API_PREFIX,
  NEXT_PUBLIC_SANCTUM_CSRF_PATH: process.env.NEXT_PUBLIC_SANCTUM_CSRF_PATH,
  NEXT_PUBLIC_REVERB_APP_KEY: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
  NEXT_PUBLIC_REVERB_HOST: process.env.NEXT_PUBLIC_REVERB_HOST,
  NEXT_PUBLIC_REVERB_PORT: process.env.NEXT_PUBLIC_REVERB_PORT,
  NEXT_PUBLIC_REVERB_SCHEME: process.env.NEXT_PUBLIC_REVERB_SCHEME,
  NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT: process.env.NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
};

const parsed = schema.safeParse(raw);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  const message = `Invalid environment variables:\n${issues}\n\nCopy .env.example to .env.local and fill in the values.`;

  if (process.env.NODE_ENV === "development") {
    throw new Error(message);
  }
  // Production: log and continue with the raw values so the app still boots.
  console.error(message);
}

export const env: Env = parsed.success ? parsed.data : (raw as unknown as Env);

/** Absolute base URL for the Laravel API, e.g. http://localhost:8000/api */
export const apiBaseUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}${env.NEXT_PUBLIC_API_PREFIX}`;

/** Absolute URL of the Sanctum CSRF-cookie endpoint. */
export const csrfCookieUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}${env.NEXT_PUBLIC_SANCTUM_CSRF_PATH}`;

/** Absolute URL of the broadcasting auth endpoint (private Echo channels). */
export const broadcastAuthUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}${env.NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT}`;

export const isSentryEnabled = env.NEXT_PUBLIC_SENTRY_DSN.length > 0;
