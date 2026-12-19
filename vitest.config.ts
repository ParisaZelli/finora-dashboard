import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },

  test: {
    environment: "node",

    environmentOptions: {
      jsdom: {
        url: "http://localhost:3000",
      },
    },

    include: ["tests/**/*.test.{ts,tsx}"],

    clearMocks: true,
    restoreMocks: true,

    coverage: {
      provider: "v8",

      reporter: ["text", "html", "lcov"],

      include: [
        "lib/auth/permissions.ts",
        "lib/http/**/*.ts",
        "features/transactions/schemas/**/*.ts",
        "components/shared/page-header.tsx",
        "components/shared/can.tsx",
        "features/dashboard/utils/**/*.ts",
        "features/dashboard/schemas/**/*.ts",
        "lib/formatters/**/*.ts",
        "features/dashboard/components/kpi-card.tsx",
        "features/dashboard/constants/chart.constants.ts",
        "features/transactions/components/transaction-status-badge.tsx",
        "features/transactions/components/transaction-amount.tsx",
        "features/dashboard/components/recent-transactions-table.tsx",
      ],
    },
  },
});
