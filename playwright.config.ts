import { defineConfig } from "@playwright/test";

const port = 4319;

export default defineConfig({
  testDir: "e2e",
  // Uses the installed Chrome, so there is no browser to download.
  use: { baseURL: `http://localhost:${port}`, channel: "chrome" },
  webServer: { command: "node dist/server.mjs", port, env: { PORT: String(port) } },
});
