import { execFileSync } from "node:child_process";
import path from "node:path";

/**
 * Resets the Docker PostgreSQL database to a fresh seeded state and flushes
 * rate-limit cache before running the full Playwright E2E suite.
 */
async function globalSetup() {
  const apiUrl = process.env.E2E_API_URL ?? "http://localhost:8000";

  try {
    const health = await fetch(`${apiUrl}/up`);
    if (!health.ok) {
      throw new Error(`Backend health endpoint returned HTTP ${health.status}`);
    }
  } catch (error) {
    throw new Error(
      `Live Docker backend is not reachable at ${apiUrl}/up. Start Docker before running E2E tests.`,
      { cause: error },
    );
  }

  if (process.env.E2E_RESET_DB === "0") {
    return;
  }

  const beDir = path.resolve(__dirname, "..", "..", "Jameja-BE");

  execFileSync(
    "docker",
    ["compose", "exec", "-T", "app", "php", "artisan", "migrate:fresh", "--seed"],
    {
      cwd: beDir,
      stdio: "inherit",
    },
  );

  execFileSync("docker", ["compose", "exec", "-T", "app", "php", "artisan", "cache:clear"], {
    cwd: beDir,
    stdio: "inherit",
  });
}

export default globalSetup;
