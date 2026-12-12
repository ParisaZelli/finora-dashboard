import { randomBytes } from "node:crypto";

import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";

const useEdge = process.platform === "win32" && !process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",

  fullyParallel: true,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 1 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL,

    screenshot: "only-on-failure",
    trace: "off",
  },

  projects: [
    {
      name: useEdge ? "edge" : "chromium",

      use: {
        ...(useEdge ? devices["Desktop Edge"] : devices["Desktop Chrome"]),

        ...(useEdge ? { channel: "msedge" } : {}),

        viewport: {
          width: 1440,
          height: 900,
        },
      },
    },
  ],

  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",

    url: `${baseURL}/en/login`,

    reuseExistingServer: false,

    timeout: 120_000,

    env: {
      AUTH_SECRET: process.env.AUTH_SECRET ?? randomBytes(32).toString("base64url"),

      AUTH_TRUST_HOST: "true",
      AUTH_URL: baseURL,
      FINORA_DEMO_AUTH: "true",
    },
  },
});
