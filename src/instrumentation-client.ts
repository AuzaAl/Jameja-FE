"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

import { env, isSentryEnabled } from "@/config/env";

if (isSentryEnabled) {
  Sentry.init({
    dsn: env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
    // Session Replay is useful for POS bugs, but keep it light in production.
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}

export function SentryUserContext({
  userId,
  role,
  outletId,
}: {
  userId?: string | number;
  role?: string;
  outletId?: string | number;
}) {
  useEffect(() => {
    if (!isSentryEnabled) return;
    if (userId) {
      Sentry.setUser({ id: String(userId), segment: role });
      Sentry.setTag("outlet_id", String(outletId ?? ""));
    } else {
      Sentry.setUser(null);
    }
  }, [userId, role, outletId]);

  return null;
}
