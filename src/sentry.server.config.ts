import * as Sentry from "@sentry/nextjs";

import { env, isSentryEnabled } from "@/config/env";

if (isSentryEnabled) {
  Sentry.init({
    dsn: env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  });
}
