// Sentry client init — only activates when NEXT_PUBLIC_SENTRY_DSN is set.
// Loaded automatically by @sentry/nextjs on the browser side.

import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
  });
}
