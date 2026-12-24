import { test, expect, type Page } from "@playwright/test";
import { dashboardResponseSchema } from "@/features/dashboard/schemas/dashboard.schema";
import AxeBuilder from "@axe-core/playwright";

async function loginAsAdmin(page: Page) {
  await page.goto("/en/login");

  await page.locator('input[value="demo-admin"]').check();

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

test("rejects unauthenticated dashboard API requests", async ({ request }) => {
  const response = await request.get("/api/dashboard?range=30d");

  expect(response.status()).toBe(401);

  const body = await response.json();

  expect(body).toMatchObject({
    code: "UNAUTHORIZED",
  });

  expect(body).not.toHaveProperty("summary");
});

test.describe("Financial Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("displays the default 30-day dashboard", async ({ page }) => {
    await expect(page.getByTestId("dashboard-balance")).toHaveText("$100,673.75");

    await expect(page.getByTestId("dashboard-income")).toHaveText("$715.00");

    await expect(page.getByTestId("dashboard-expenses")).toHaveText("$935.00");

    await expect(page.getByTestId("dashboard-pending-count")).toHaveText("8");

    await expect(page.getByTestId("dashboard-net-cash-flow")).toHaveText("-$220.00");
  });

  test("updates dashboard data when the range changes", async ({ page }) => {
    await page
      .getByRole("button", {
        name: "Last 7 days",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/en\/dashboard\?range=7d$/);

    await expect(page.getByTestId("dashboard-income")).toHaveText("$13.75");

    await expect(page.getByTestId("dashboard-expenses")).toHaveText("$68.75");

    await expect(page.getByTestId("dashboard-pending-count")).toHaveText("2");

    await expect(page.getByTestId("dashboard-net-cash-flow")).toHaveText("-$55.00");

    // The balance must remain unchanged.
    await expect(page.getByTestId("dashboard-balance")).toHaveText("$100,673.75");
  });

  test("preserves the selected range after refresh", async ({ page }) => {
    await page.goto("/en/dashboard?range=7d");

    await page.reload();

    await expect(
      page.getByRole("button", {
        name: "Last 7 days",
        exact: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");

    await expect(page.getByTestId("dashboard-income")).toHaveText("$13.75");
  });

  test("requests fresh API data when refresh is clicked", async ({ page }) => {
    const responsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname === "/api/dashboard" &&
        url.searchParams.get("range") === "30d" &&
        response.request().method() === "GET"
      );
    });

    await page
      .getByRole("button", {
        name: "Refresh dashboard",
      })
      .click();

    const response = await responsePromise;

    expect(response.status()).toBe(200);
  });

  test("falls back to the default range for invalid parameters", async ({ page }) => {
    await page.goto("/en/dashboard?range=invalid");

    await expect(page.getByTestId("dashboard-income")).toHaveText("$715.00");
  });

  test("renders financial charts", async ({ page }) => {
    const cashFlowChart = page.getByTestId("dashboard-cash-flow-chart");

    const expenseChart = page.getByTestId("dashboard-expense-chart");

    await expect(cashFlowChart).toBeVisible();

    await expect(expenseChart).toBeVisible();

    await expect(cashFlowChart.locator("svg.recharts-surface").first()).toBeVisible();

    await expect(expenseChart.locator("svg.recharts-surface").first()).toBeVisible();
  });

  test("updates expense breakdown when the range changes", async ({ page }) => {
    const expenseTotal = page.getByTestId("dashboard-expense-chart-total");

    await expect(expenseTotal).toHaveText("$935.00");

    await page
      .getByRole("button", {
        name: "Last 7 days",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/en\/dashboard\?range=7d$/);

    await expect(expenseTotal).toHaveText("$68.75");

    await expect(page.getByTestId("dashboard-expenses")).toHaveText("$68.75");
  });

  test("provides accessible cash flow data", async ({ page }) => {
    const chart = page.getByTestId("dashboard-cash-flow-chart");

    await chart
      .getByText("View chart data", {
        exact: true,
      })
      .click();

    const table = chart.getByRole("table");

    await expect(table).toBeVisible();

    // 30 dates plus the header row.
    await expect(table.getByRole("row")).toHaveCount(31);
  });

  test("displays the five most recent transactions", async ({ page }) => {
    const recentTransactions = page.getByTestId("dashboard-recent-transactions");

    await expect(recentTransactions).toBeVisible();

    const table = recentTransactions.getByRole("table");

    const rows = table.getByRole("row");

    // Header row + five transaction rows.
    await expect(rows).toHaveCount(6);

    await expect(rows.nth(1)).toContainText("REF-10001");

    await expect(rows.nth(1)).toContainText("+$13.75");

    await expect(rows.nth(1)).toContainText("Completed");

    await expect(rows.nth(5)).toContainText("REF-10005");

    await expect(rows.nth(5)).toContainText("-$68.75");
  });

  test("preserves valid recent transactions when the range changes", async ({ page }) => {
    await page
      .getByRole("button", {
        name: "Last 7 days",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/en\/dashboard\?range=7d$/);

    await expect(page.getByTestId("dashboard-income")).toHaveText("$13.75");

    const table = page.getByTestId("dashboard-recent-transactions").getByRole("table");

    await expect(table.getByRole("row")).toHaveCount(6);

    await expect(table.getByRole("row").nth(1)).toContainText("REF-10001");

    await expect(table.getByRole("row").nth(5)).toContainText("REF-10005");
  });

  test("navigates to the transactions module", async ({ page }) => {
    const link = page.getByTestId("dashboard-recent-transactions").getByRole("link", {
      name: "View all transactions",
    });

    await expect(link).toHaveAttribute("href", "/en/transactions");

    await link.click();

    await expect(page).toHaveURL(/\/en\/transactions\/?$/);
  });

  test("rejects invalid dashboard query parameters", async ({ page }) => {
    const invalidQueries = ["range=90d", "range=", "range=invalid", "range=7d&range=30d"];

    for (const query of invalidQueries) {
      const response = await page.request.get(`/api/dashboard?${query}`);

      expect(response.status()).toBe(400);

      expect(await response.json()).toMatchObject({
        code: "INVALID_QUERY",
      });
    }
  });

  test("prevents HTTP caching of financial responses", async ({ page }) => {
    const response = await page.request.get("/api/dashboard?range=30d");

    expect(response.status()).toBe(200);

    const cacheControl = response.headers()["cache-control"];

    expect(cacheControl).toContain("private");
    expect(cacheControl).toContain("no-store");
  });

  test("returns a valid financial response for both ranges", async ({ page }) => {
    for (const range of ["7d", "30d"] as const) {
      const response = await page.request.get(`/api/dashboard?range=${range}`);

      expect(response.status()).toBe(200);

      const data = dashboardResponseSchema.parse(await response.json());

      expect(data.period.range).toBe(range);

      expect(data.cashFlow).toHaveLength(range === "7d" ? 7 : 30);

      expect(data.recentTransactions.length).toBeLessThanOrEqual(5);
    }
  });

  test("preserves financial data when refresh fails and recovers on retry", async ({ page }) => {
    const balance = page.getByTestId("dashboard-balance");

    await expect(balance).toHaveText("$100,673.75");

    const apiPattern = "**/api/dashboard?*";

    await page.route(apiPattern, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({
          code: "INTERNAL_ERROR",
          message: "Temporary server error.",
        }),
      });
    });

    await page
      .getByRole("button", {
        name: "Refresh dashboard",
      })
      .click();

    const errorMessage = page.getByText("Unable to refresh the latest financial information.", {
      exact: true,
    });

    await expect(errorMessage).toBeVisible();

    // Existing financial data must remain visible.
    await expect(balance).toHaveText("$100,673.75");

    await expect(page.getByTestId("dashboard-cash-flow-chart")).toBeVisible();

    await expect(page.getByTestId("dashboard-recent-transactions")).toBeVisible();

    // Restore normal API requests.
    await page.unroute(apiPattern);

    await page
      .getByRole("button", {
        name: "Try again",
        exact: true,
      })
      .click();

    await expect(errorMessage).not.toBeVisible();

    await expect(balance).toHaveText("$100,673.75");
  });

  for (const locale of ["en", "fa"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`passes accessibility checks in ${locale} ${theme} mode`, async ({ page }, testInfo) => {
        await page.addInitScript((selectedTheme) => {
          localStorage.setItem("finora-theme", selectedTheme);
        }, theme);

        await page.goto(`/${locale}/dashboard`);

        const main = page.getByRole("main");

        await expect(main).toHaveCount(1);

        const balance = main.getByTestId("dashboard-balance");

        await expect(balance).toHaveCount(1);
        await expect(balance).toBeVisible();

        const html = page.locator("html");

        await expect(html).toHaveAttribute("lang", locale);

        await expect(html).toHaveAttribute("dir", locale === "fa" ? "rtl" : "ltr");

        await expect(html).toHaveClass(new RegExp(`(^|\\s)${theme}(\\s|$)`));

        const cashFlowChart = main.getByTestId("dashboard-cash-flow-chart");

        await expect(cashFlowChart).toHaveCount(1);
        await expect(cashFlowChart).toBeVisible();

        await expect(cashFlowChart.locator("svg.recharts-surface").first()).toBeVisible();

        const results = await new AxeBuilder({
          page,
        })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();

        await testInfo.attach("accessibility-results", {
          body: JSON.stringify(results.violations, null, 2),
          contentType: "application/json",
        });

        expect(results.violations).toEqual([]);
      });
    }
  }
});
