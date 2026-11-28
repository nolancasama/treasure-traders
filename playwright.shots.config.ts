import { existsSync, statSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const external = process.env.BASE_URL;
const worktree = existsSync(".git") && statSync(".git").isFile();
const port = Number(process.env.PREVIEW_PORT ?? (worktree ? 4284 : 4184));
const baseURL = external || `http://127.0.0.1:${port}`;

// Screenshot passes for visual review (not assertions). Each slice adds its own
// tests/shots/<name>.spec.ts and writes PNGs under .tmp/shots/<name>/.
export default defineConfig({
  testDir: "./tests/shots",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: Number(process.env.PW_WORKERS ?? 1),
  timeout: 240_000,
  reporter: "line",
  outputDir: ".tmp/shots-results",
  globalSetup: "./tests/support/global-setup.ts",
  use: {
    ...devices["Desktop Chrome"],
    channel: "chromium",
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
    baseURL,
    launchOptions: {
      args: process.env.CB_SWIFTSHADER === "1"
        ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : []
    }
  },
  webServer: external ? undefined : {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 60_000
  },
  projects: [
    { name: "visual", testDir: "./tests/visual" },
    {
      name: "chromebook",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }
    }
  ]
});
