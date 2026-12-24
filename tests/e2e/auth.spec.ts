import { test, expect, type Page } from "@playwright/test";

import {
  accountListResponseSchema,
  accountWithBalanceSchema,
} from "@/features/accounts/schemas/account.schema";

type DemoRole = "admin" | "operator" | "viewer";

async function loginAs(page: Page, role: DemoRole) {
  await page.goto("/en/login");

  await page.locator(`input[value="demo-${role}"]`).check();

  await page
    .getByRole("button", {
      name: /continue as/i,
    })
    .click();

  await expect(page).toHaveURL(/\/en\/dashboard\/?$/);

  await expect(
    page.getByRole("heading", {
      name: "Financial Overview",
    }),
  ).toBeVisible();
}

const exportPayload = {
  mode: "filtered",
  query: {
    page: 1,
    pageSize: 10,
    status: "all",
  },
} as const;

// Authentication tests

test.describe("Authentication", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/en/dashboard");

    await expect(page).toHaveURL(/\/en\/login\/?$/);
  });

  test("allows administrators to sign in", async ({ page }) => {
    await loginAs(page, "admin");

    await expect(page.getByText("Parisa Zelli", { exact: true })).toBeVisible();
  });

  test("allows administrators to access reconciliation", async ({ page }) => {
    await loginAs(page, "admin");

    await page
      .getByRole("navigation", {
        name: "Main navigation",
      })
      .getByRole("link", {
        name: "Reconciliation",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/en\/reconciliation\/?$/);
  });

  test("hides restricted navigation from viewers", async ({ page }) => {
    await loginAs(page, "viewer");

    const navigation = page.getByRole("navigation", {
      name: "Main navigation",
    });

    await expect(
      navigation.getByRole("link", {
        name: "Reconciliation",
        exact: true,
      }),
    ).toHaveCount(0);
  });

  test("blocks direct access to restricted pages", async ({ page }) => {
    await loginAs(page, "viewer");

    await page.goto("/en/reconciliation");

    await expect(page).toHaveURL(/\/en\/403\/?$/);

    await expect(
      page.getByRole("heading", {
        name: "Access denied",
      }),
    ).toBeVisible();
  });

  test("returns 401 for unauthenticated API requests", async ({ request }) => {
    const response = await request.get("/api/transactions");

    expect(response.status()).toBe(401);
  });

  test("enforces viewer permissions at API level", async ({ page }) => {
    await loginAs(page, "viewer");

    const allowedResponse = await page.request.get("/api/transactions");

    expect(allowedResponse.status()).toBe(200);

    const deniedResponse = await page.request.get("/api/reconciliation");

    expect(deniedResponse.status()).toBe(403);
  });

  test("allows operators to access reconciliation", async ({ page }) => {
    await loginAs(page, "operator");

    const response = await page.request.get("/api/reconciliation");

    expect(response.status(), response.ok() ? undefined : await response.text()).toBe(200);
  });

  test("signs users out and removes access", async ({ page }) => {
    await loginAs(page, "admin");

    await page
      .getByRole("button", {
        name: "Sign out",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/en\/login\/?$/);

    const response = await page.request.get("/api/transactions");

    expect(response.status()).toBe(401);

    await page.goto("/en/dashboard");

    await expect(page).toHaveURL(/\/en\/login\/?$/);
  });
});

// Transaction RBAC tests

test.describe("Transaction Permissions", () => {
  test("allows viewers to read transactions", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.get("/api/transactions");

    expect(response.status()).toBe(200);
  });

  test("prevents viewers from creating transactions", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.post("/api/transactions", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {},
    });

    expect(response.status()).toBe(403);
  });

  test("prevents viewers from editing transactions", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.patch("/api/transactions/TXN-1001", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {},
    });

    expect(response.status()).toBe(403);
  });

  test("prevents viewers from changing transaction status", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.patch("/api/transactions/TXN-1001/status", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {},
    });

    expect(response.status()).toBe(403);
  });

  test("prevents viewers from exporting transactions", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.post("/api/transactions/export", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: exportPayload,
    });

    expect(response.status()).toBe(403);
  });

  test("prevents viewers from importing transactions", async ({ page }) => {
    await loginAs(page, "viewer");

    const response = await page.request.post("/api/transactions/import", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {
        csv: "test",
      },
    });

    expect(response.status()).toBe(403);
  });

  test("allows administrators to export transactions", async ({ page }) => {
    await loginAs(page, "admin");

    const response = await page.request.post("/api/transactions/export", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: exportPayload,
    });

    expect(response.status()).toBe(200);

    expect(response.headers()["content-type"]).toContain("text/csv");

    expect(response.headers()["content-disposition"]).toContain("attachment");

    const csv = await response.text();

    expect(csv).toContain("referenceNumber");
    expect(csv).toContain("amount");
  });

  test("allows operators to export transactions", async ({ page }) => {
    await loginAs(page, "operator");

    const response = await page.request.post("/api/transactions/export", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: exportPayload,
    });

    expect(response.status()).toBe(200);

    expect(response.headers()["content-type"]).toContain("text/csv");
  });

  test("rejects CSV export from an untrusted origin", async ({ page }) => {
    await loginAs(page, "admin");

    const response = await page.request.post("/api/transactions/export", {
      headers: {
        Origin: "https://untrusted.example",
      },
      data: exportPayload,
    });

    expect(response.status()).toBe(403);

    expect(await response.json()).toMatchObject({
      code: "INVALID_ORIGIN",
    });
  });

  test("prevents operators from importing transactions", async ({ page }) => {
    await loginAs(page, "operator");

    const response = await page.request.post("/api/transactions/import", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {
        csv: "test",
      },
    });

    expect(response.status()).toBe(403);
  });

  test("prevents operators from changing transaction status", async ({ page }) => {
    await loginAs(page, "operator");

    const response = await page.request.patch("/api/transactions/TXN-1001/status", {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      data: {},
    });

    expect(response.status()).toBe(403);
  });
});

test.describe("Accounts API", () => {
  test("rejects unauthenticated account requests", async ({ request }) => {
    const response = await request.get("/api/accounts");

    expect(response.status()).toBe(401);
  });

  for (const role of ["admin", "operator", "viewer"] as const) {
    test(`allows ${role} to view accounts`, async ({ page }) => {
      await loginAs(page, role);

      const response = await page.request.get("/api/accounts?page=1&pageSize=2");

      expect(response.status()).toBe(200);

      const result = accountListResponseSchema.parse(await response.json());

      expect(result.data).toHaveLength(2);
      expect(result.meta.totalItems).toBe(5);
      expect(result.meta.totalPages).toBe(3);

      expect(response.headers()["cache-control"]).toContain("no-store");
    });
  }

  test("returns account details", async ({ page }) => {
    await loginAs(page, "admin");

    const response = await page.request.get("/api/accounts/ACC-1");

    expect(response.status()).toBe(200);

    const account = accountWithBalanceSchema.parse(await response.json());

    expect(account.id).toBe("ACC-1");
    expect(account.name).toBe("Operating Account");
    expect(account.currency).toBe("USD");
  });

  test("returns 404 for an unknown account", async ({ page }) => {
    await loginAs(page, "admin");

    const response = await page.request.get("/api/accounts/ACC-9999");

    expect(response.status()).toBe(404);

    expect(await response.json()).toMatchObject({
      code: "NOT_FOUND",
    });
  });

  test("rejects invalid account query parameters", async ({ page }) => {
    await loginAs(page, "admin");

    const response = await page.request.get("/api/accounts?page=0");

    expect(response.status()).toBe(400);

    expect(await response.json()).toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });
});
