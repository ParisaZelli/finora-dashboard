import type { CashFlowPoint, ExpenseBreakdownItem } from "../types/dashboard.types";

import { getExpenseCategoryConfig } from "../constants/chart.constants";

export function toChartAmount(amountMinor: string): number | null {
  if (!/^-?\d+$/.test(amountMinor)) {
    return null;
  }

  const value = Number(amountMinor);

  if (!Number.isSafeInteger(value)) {
    return null;
  }

  return value / 100;
}

export function buildCashFlowChartData(points: readonly CashFlowPoint[]) {
  return points.map((point) => ({
    ...point,

    income: toChartAmount(point.incomeMinor),

    expenses: toChartAmount(point.expensesMinor),
  }));
}

export function buildExpenseChartData(items: readonly ExpenseBreakdownItem[]) {
  return items
    .filter((item) => BigInt(item.amountMinor) > 0n)
    .map((item) => {
      const config = getExpenseCategoryConfig(item.categoryId);

      return {
        ...item,

        value: toChartAmount(item.amountMinor),

        labelKey: config.labelKey,

        fill: config.color,
      };
    });
}

export function calculateExpenseShare(amountMinor: string, totalMinor: string): number {
  const amount = BigInt(amountMinor);
  const total = BigInt(totalMinor);

  if (total <= 0n) {
    return 0;
  }

  // Round to one decimal place in percentage.
  const tenths = (amount * 1000n + total / 2n) / total;

  return Number(tenths) / 10;
}
