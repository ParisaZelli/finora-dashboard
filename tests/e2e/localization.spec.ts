import { expect, test } from "@playwright/test";

test.describe("Localization", () => {
  test("renders English pages in LTR direction", async ({ page }) => {
    await page.goto("/en/login");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await expect(
      page.getByRole("heading", {
        name: "Welcome to Finora",
      }),
    ).toBeVisible();
  });

  test("renders Persian pages in RTL direction", async ({ page }) => {
    await page.goto("/fa/login");

    await expect(page.locator("html")).toHaveAttribute("lang", "fa");

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await expect(
      page.getByRole("heading", {
        name: "به فینورا خوش آمدید",
      }),
    ).toBeVisible();
  });

  test("preserves query parameters when switching languages", async ({ page }) => {
    await page.goto("/en/login?source=demo");

    await page
      .getByRole("button", {
        name: "Change language",
      })
      .click();

    await page
      .getByRole("menuitem", {
        name: "فارسی",
      })
      .click();

    await expect(page).toHaveURL(/\/fa\/login\?source=demo$/);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("preserves dark mode after refreshing", async ({ page }) => {
    await page.goto("/en/login");

    await page
      .getByRole("button", {
        name: "Change appearance",
      })
      .click();

    await page
      .getByRole("menuitem", {
        name: "Dark",
        exact: true,
      })
      .click();

    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    await page.reload();

    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });
});
