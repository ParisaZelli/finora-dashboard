import { describe, expect, it } from "vitest";

import type { Transaction } from "@/features/transactions/types/transaction.types";

import { calculateDashboard } from "@/features/dashboard/utils/calculate-dashboard";

import { dashboardResponseSchema } from "@/features/dashboard/schemas/dashboard.schema";

function createTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "TXN-001",
    referenceNumber: "REF-001",

    accountId: "ACC-001",
    categoryId: "CAT-1",

    type: "income",
    status: "completed",

    amount: {
      amountMinor: "1000",
      currency: "USD",
    },

    description: "Test transaction",

    occurredAt: "2026-12-08T00:00:00.000Z",
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",

    ...overrides,
  };
}

const transactions: Transaction[] = [
  createTransaction({
    id: "income",
  }),

  createTransaction({
    id: "expense",
    type: "expense",
    amount: {
      amountMinor: "300",
      currency: "USD",
    },
  }),

  createTransaction({
    id: "pending",
    status: "pending",
  }),

  createTransaction({
    id: "failed",
    status: "failed",
  }),

  createTransaction({
    id: "reversed",
    status: "reversed",
  }),

  createTransaction({
    id: "before-period",
    occurredAt: "2026-12-03T00:00:00.000Z",
    amount: {
      amountMinor: "200",
      currency: "USD",
    },
  }),

  createTransaction({
    id: "future",
    occurredAt: "2026-12-11T00:00:00.000Z",
  }),
];

function calculate() {
  return calculateDashboard({
    transactions,
    range: "7d",
    asOf: "2026-12-10",
    openingBalanceMinor: "10000",
  });
}

describe("Dashboard financial calculations", () => {
  it("calculates the correct date range", () => {
    const result = calculate();

    expect(result.period).toEqual({
      range: "7d",
      from: "2026-12-04",
      to: "2026-12-10",
    });
  });

  it("includes only completed income", () => {
    expect(calculate().summary.totalIncomeMinor).toBe("1000");
  });

  it("includes only completed expenses", () => {
    expect(calculate().summary.totalExpensesMinor).toBe("300");
  });

  it("calculates net cash flow", () => {
    expect(calculate().summary.netCashFlowMinor).toBe("700");
  });

  it("includes transactions before the period in balance", () => {
    expect(calculate().summary.totalBalanceMinor).toBe("10900");
  });

  it("counts pending transactions separately", () => {
    expect(calculate().summary.pendingTransactions).toBe(1);
  });

  it("includes days without transactions", () => {
    const result = calculate();

    expect(result.cashFlow).toHaveLength(7);

    expect(result.cashFlow[0]).toEqual({
      date: "2026-12-04",
      incomeMinor: "0",
      expensesMinor: "0",
    });
  });

  it("aggregates cash flow by date", () => {
    const point = calculate().cashFlow.find((item) => item.date === "2026-12-08");

    expect(point).toEqual({
      date: "2026-12-08",
      incomeMinor: "1000",
      expensesMinor: "300",
    });
  });

  it("groups completed expenses by category", () => {
    expect(calculate().expenseBreakdown).toEqual([
      {
        categoryId: "CAT-1",
        amountMinor: "300",
      },
    ]);
  });

  it("excludes transactions outside the selected period from recent transactions", () => {
    const result = calculate();

    const ids = result.recentTransactions.map((transaction) => transaction.id);

    expect(ids).not.toContain("future");

    expect(ids).not.toContain("before-period");

    expect(ids).toHaveLength(5);
  });

  it("preserves balance when the date range changes", () => {
    const sevenDays = calculate();

    const thirtyDays = calculateDashboard({
      transactions,
      range: "30d",
      asOf: "2026-12-10",
      openingBalanceMinor: "10000",
    });

    expect(sevenDays.summary.totalBalanceMinor).toBe(thirtyDays.summary.totalBalanceMinor);

    expect(thirtyDays.summary.totalIncomeMinor).toBe("1200");
  });

  it("handles empty transaction data", () => {
    const result = calculateDashboard({
      transactions: [],
      range: "7d",
      asOf: "2026-12-10",
      openingBalanceMinor: "10000",
    });

    expect(result.summary).toEqual({
      totalBalanceMinor: "10000",
      totalIncomeMinor: "0",
      totalExpensesMinor: "0",
      netCashFlowMinor: "0",
      pendingTransactions: 0,
    });

    expect(result.expenseBreakdown).toEqual([]);

    expect(result.recentTransactions).toEqual([]);
  });

  it("returns a valid API response contract", () => {
    expect(dashboardResponseSchema.safeParse(calculate()).success).toBe(true);
  });

  it("preserves large integer amounts without floating point loss", () => {
    const result = calculateDashboard({
      transactions: [
        createTransaction({
          amount: {
            amountMinor: "9007199254740993",
            currency: "USD",
          },
        }),
      ],
      range: "7d",
      asOf: "2026-12-10",
      openingBalanceMinor: "1",
    });

    expect(result.summary.totalBalanceMinor).toBe("9007199254740994");
  });

  it("keeps daily income consistent with total income", () => {
    const result = calculate();

    const dailyIncome = result.cashFlow.reduce(
      (total, point) => total + BigInt(point.incomeMinor),
      0n,
    );

    expect(dailyIncome.toString()).toBe(result.summary.totalIncomeMinor);
  });

  it("keeps daily expenses consistent with total expenses", () => {
    const result = calculate();

    const dailyExpenses = result.cashFlow.reduce(
      (total, point) => total + BigInt(point.expensesMinor),
      0n,
    );

    expect(dailyExpenses.toString()).toBe(result.summary.totalExpensesMinor);
  });

  it("keeps category totals consistent with total expenses", () => {
    const result = calculate();

    const categoryExpenses = result.expenseBreakdown.reduce(
      (total, category) => total + BigInt(category.amountMinor),
      0n,
    );

    expect(categoryExpenses.toString()).toBe(result.summary.totalExpensesMinor);
  });

  it("keeps net cash flow consistent with financial totals", () => {
    const { summary } = calculate();

    const netCashFlow = BigInt(summary.totalIncomeMinor) - BigInt(summary.totalExpensesMinor);

    expect(netCashFlow.toString()).toBe(summary.netCashFlowMinor);
  });

  it("does not mutate the original transactions", () => {
    const original = structuredClone(transactions);

    calculate();

    expect(transactions).toEqual(original);
  });

  it("returns only the five latest transactions in descending order", () => {
    const items = [4, 10, 7, 5, 9, 6, 8].map((day) =>
      createTransaction({
        id: `TXN-${day}`,
        occurredAt: `2026-12-${String(day).padStart(2, "0")}T00:00:00.000Z`,
      }),
    );

    const result = calculateDashboard({
      transactions: items,
      range: "7d",
      asOf: "2026-12-10",
      openingBalanceMinor: "0",
    });

    expect(result.recentTransactions.map((transaction) => transaction.id)).toEqual([
      "TXN-10",
      "TXN-9",
      "TXN-8",
      "TXN-7",
      "TXN-6",
    ]);
  });
});
