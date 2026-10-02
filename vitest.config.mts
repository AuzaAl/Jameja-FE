import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules", ".next", "e2e"],
    // Vite only auto-exposes VITE_* vars; the app uses NEXT_PUBLIC_*, so the
    // values the unit tests rely on are declared explicitly here.
    env: {
      NEXT_PUBLIC_API_URL: "http://localhost:8000",
      NEXT_PUBLIC_API_PREFIX: "/api",
      NEXT_PUBLIC_SANCTUM_CSRF_PATH: "/sanctum/csrf-cookie",
      NEXT_PUBLIC_REVERB_APP_KEY: "test-key",
      NEXT_PUBLIC_REVERB_HOST: "localhost",
      NEXT_PUBLIC_REVERB_PORT: "8080",
      NEXT_PUBLIC_REVERB_SCHEME: "http",
      NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT: "/broadcasting/auth",
      NEXT_PUBLIC_SENTRY_DSN: "",
      NEXT_PUBLIC_APP_NAME: "JaMeja",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.{test,spec}.{ts,tsx}",
        "src/**/*.d.ts",
        "src/types/**",
        "src/components/ui/**",
      ],
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
