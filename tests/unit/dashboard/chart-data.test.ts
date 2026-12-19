import { describe, expect, it } from "vitest";

import {
  buildCashFlowChartData,
  buildExpenseChartData,
  calculateExpenseShare,
  toChartAmount,
} from "@/features/dashboard/utils/chart-data";

describe("Chart amount conversion", () => {
  it("converts minor units to chart amounts", () => {
    expect(toChartAmount("125075")).toBe(1250.75);
  });

  it("supports zero amounts", () => {
    expect(toChartAmount("0")).toBe(0);
  });

  it("supports negative amounts", () => {
    expect(toChartAmount("-5500")).toBe(-55);
  });

  it("rejects amounts outside the safe integer range", () => {
    expect(toChartAmount("9007199254740993")).toBeNull();
  });

  it.each(["invalid", "", "12.5", "1e5"])("rejects invalid amount: %s", (value) => {
    expect(toChartAmount(value)).toBeNull();
  });
});

describe("Cash flow chart data", () => {
  it("preserves original financial values", () => {
    const result = buildCashFlowChartData([
      {
        date: "2026-12-10",
        incomeMinor: "125075",
        expensesMinor: "5000",
      },
    ]);

    expect(result).toEqual([
      {
        date: "2026-12-10",
        incomeMinor: "125075",
        expensesMinor: "5000",
        income: 1250.75,
        expenses: 50,
      },
    ]);
  });

  it("preserves days without transactions", () => {
    const result = buildCashFlowChartData([
      {
        date: "2026-12-10",
        incomeMinor: "0",
        expensesMinor: "0",
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]?.income).toBe(0);
    expect(result[0]?.expenses).toBe(0);
  });
});

describe("Expense chart data", () => {
  it("assigns a stable category color", () => {
    const result = buildExpenseChartData([
      {
        categoryId: "CAT-2",
        amountMinor: "10000",
      },
    ]);

    expect(result[0]).toMatchObject({
      categoryId: "CAT-2",
      amountMinor: "10000",
      value: 100,
      labelKey: "payroll",
      fill: "var(--chart-2)",
    });
  });

  it("uses a fallback for unknown categories", () => {
    const result = buildExpenseChartData([
      {
        categoryId: "CAT-999",
        amountMinor: "1000",
      },
    ]);

    expect(result[0]).toMatchObject({
      labelKey: "unknown",
      fill: "var(--chart-5)",
    });
  });

  it("excludes categories with zero expenses", () => {
    const result = buildExpenseChartData([
      {
        categoryId: "CAT-1",
        amountMinor: "0",
      },
    ]);

    expect(result).toEqual([]);
  });
});

describe("Expense share calculation", () => {
  it("calculates category percentage", () => {
    expect(calculateExpenseShare("2500", "10000")).toBe(25);
  });

  it("rounds to one decimal place", () => {
    expect(calculateExpenseShare("1", "3")).toBe(33.3);
  });

  it("handles zero total expenses", () => {
    expect(calculateExpenseShare("0", "0")).toBe(0);
  });

  it("supports large amounts", () => {
    expect(calculateExpenseShare("9007199254740993", "18014398509481986")).toBe(50);
  });
});
