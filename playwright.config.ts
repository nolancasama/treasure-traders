import { existsSync, statSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// BASE_URL=http://127.0.0.1:5173 runs against a dev server instead of the built preview.
const external = process.env.BASE_URL;
const worktree = existsSync(".git") && statSync(".git").isFile();
const port = Number(process.env.PREVIEW_PORT ?? (worktree ? 4283 : 4183));
const baseURL = external || `http://127.0.0.1:${port}`;

export default defineConfig({
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: Number(process.env.PW_WORKERS ?? 1),
  retries: process.env.CI ? 1 : 0,
  timeout: 240_000,
  reporter: [["line"], ["json", { outputFile: ".tmp/e2e-results.json" }]],
  globalSetup: "./tests/support/global-setup.ts",
  use: {
    ...devices["Desktop Chrome"],
    channel: "chromium",
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      args: process.env.CB_SWIFTSHADER === "1"
        ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : []
    }
  },
  webServer: external
    ? undefined
    : {
        command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000
      },
  projects: [
    { name: "functional", testDir: "./tests/e2e", testMatch: "**/smoke.spec.ts" },
    // Fast gallery assertions and geometry budgets also belong to Tier 1.
    { name: "functional-gallery", testDir: "./tests/shots", testMatch: ["**/ui.spec.ts", "**/world.spec.ts"] },
    {
      name: "visual", testDir: "./tests",
      testMatch: ["**/visual/**/*.spec.ts", "**/shots/**/*.spec.ts"],
      testIgnore: ["**/shots/ui.spec.ts", "**/shots/world.spec.ts"]
    },
    { name: "perf", testDir: "./tests/perf" },
    { name: "soak", testDir: "./tests/soak" },
    {
      name: "chromebook-short",
      testDir: "./tests/e2e",
      testIgnore: ["**/*.campaign.spec.ts", "**/game.school-gate.spec.ts", "**/smoke.spec.ts"],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }
    },
    // Project identity gives each long campaign a fresh worker and browser,
    // even with workers: 1. Context fixtures still close after every test.
    {
      name: "chromebook-school-gate",
      testDir: "./tests/e2e",
      testMatch: "**/game.school-gate.spec.ts",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, hasTouch: true, trace: "off" }
    },
    {
      name: "chromebook-mic-free",
      testDir: "./tests/e2e",
      testMatch: "**/game.mic-free.campaign.spec.ts",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, trace: "off" }
    },
    {
      name: "chromebook-speech",
      testDir: "./tests/e2e",
      testMatch: "**/game.speech.campaign.spec.ts",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, trace: "off" }
    }
  ]
});
