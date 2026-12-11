import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";

export default defineConfig({
  expect: { timeout: 15_000 },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.PLAYWRIGHT_CHANNEL,
      },
    },
    {
      name: "mobile-dark",
      use: {
        ...devices["Pixel 7"],
        channel: process.env.PLAYWRIGHT_CHANNEL,
        colorScheme: "dark",
      },
    },
  ],
  testDir: "./tests",
  timeout: 90_000,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: `node node_modules/next/dist/bin/next ${process.env.CI ? "start" : "dev"} --port 3100`,
    timeout: 120_000,
    url: baseURL,
  },
});
