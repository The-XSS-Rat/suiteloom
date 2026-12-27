import { readFileSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// SHOP_ENV=acceptance npm run test:smoke
const environments = JSON.parse(readFileSync(new URL("environments.json", import.meta.url), "utf8"));
const name = process.env.SHOP_ENV ?? "test";
const environment = environments[name];
if (!environment) throw new Error(`Unknown environment ${name}. Choose from ${Object.keys(environments).join(", ")}`);

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: environment.baseUrl, channel: "chrome" },
  webServer: environment.startServer
    ? { command: "node --experimental-strip-types src/server.ts", port: 4400 }
    : undefined,
});
