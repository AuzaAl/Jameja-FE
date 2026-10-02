import * as Sentry from "@sentry/nextjs";

import { env, isSentryEnabled } from "@/config/env";

export async function register() {
  if (!isSentryEnabled) return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }

  Sentry.setTag("app", env.NEXT_PUBLIC_APP_NAME);
}

// Captures errors thrown in nested React Server Components.
export const onRequestError = Sentry.captureRequestError;
