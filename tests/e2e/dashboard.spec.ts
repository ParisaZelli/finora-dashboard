import { test, expect, type Page } from "@playwright/test";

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
});
