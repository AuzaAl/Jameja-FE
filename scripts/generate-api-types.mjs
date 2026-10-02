/**
 * Generate TypeScript types from the backend OpenAPI document (Scramble).
 *
 * Why a script instead of inline shell: `${VAR:-default}` is bash-only and
 * breaks under cmd.exe, which is what npm/pnpm scripts use on Windows.
 * This runs identically on Windows, macOS and Linux (and in CI).
 *
 * Usage:
 *   pnpm api:types
 *   OPENAPI_URL=http://localhost:8000/docs/api.json pnpm api:types
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_URL = "http://localhost:8000/docs/api.json";
const url = process.env.OPENAPI_URL?.trim() || DEFAULT_URL;
const output = "src/types/api.generated.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Resolve the CLI entry point from node_modules and run it with the current
 * Node binary. This avoids spawning a `.cmd` shim, which Node >= 20 refuses
 * to do without a shell (EINVAL) for security reasons.
 */
const require = createRequire(import.meta.url);
let cliPath;
try {
  const pkgPath = require.resolve("openapi-typescript/package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.["openapi-typescript"];
  cliPath = path.resolve(path.dirname(pkgPath), bin);
} catch {
  console.error("✖ openapi-typescript is not installed. Run `pnpm install` first.");
  process.exit(1);
}

console.log("→ Generating API types");
console.log(`  from: ${url}`);
console.log(`  to:   ${output}`);

const result = spawnSync(process.execPath, [cliPath, url, "-o", output], {
  stdio: "inherit",
  cwd: root,
});

if (result.error) {
  console.error(`\n✖ Could not run openapi-typescript: ${result.error.message}`);
  process.exit(1);
}

if (result.status !== 0) {
  console.error(
    `\n✖ Failed to generate API types.\n` +
      `  Is the backend running and Scramble enabled at ${url}?\n` +
      `  Override with: OPENAPI_URL=<url> pnpm api:types`,
  );
  process.exit(result.status ?? 1);
}

console.log(`\n✔ Wrote ${output}`);
