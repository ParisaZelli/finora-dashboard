import { test, expect, type Page } from "@playwright/test";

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

test.describe("Authentication", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/en/dashboard");

    await expect(page).toHaveURL(/\/en\/login\/?$/);
  });

  test("allows administrators to sign in", async ({ page }) => {
    await loginAs(page, "admin");

    await expect(page.getByText("Alex Morgan")).toBeVisible();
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

    const navigation = page.getByRole("navigation", { name: "Main navigation" });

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

    expect(response.status()).toBe(200);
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
