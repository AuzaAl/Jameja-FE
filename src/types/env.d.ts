declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_API_URL: string;
    NEXT_PUBLIC_API_PREFIX: string;
    NEXT_PUBLIC_SANCTUM_CSRF_PATH: string;
    NEXT_PUBLIC_REVERB_APP_KEY: string;
    NEXT_PUBLIC_REVERB_HOST: string;
    NEXT_PUBLIC_REVERB_PORT: string;
    NEXT_PUBLIC_REVERB_SCHEME: "http" | "https";
    NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT: string;
    NEXT_PUBLIC_SENTRY_DSN?: string;
    NEXT_PUBLIC_APP_NAME: string;
    NEXT_PUBLIC_APP_URL: string;

    SENTRY_ORG?: string;
    SENTRY_PROJECT?: string;
    SENTRY_AUTH_TOKEN?: string;
  }
}
