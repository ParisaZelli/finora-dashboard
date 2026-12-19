import type { Transaction } from "@/features/transactions/types/transaction.types";

import type { DashboardRange, DashboardResponse } from "../types/dashboard.types";

const RANGE_DAYS: Record<DashboardRange, number> = {
  "7d": 7,
  "30d": 30,
};

const DAY_IN_MS = 86_400_000;

interface CalculateDashboardParams {
  transactions: readonly Transaction[];
  range: DashboardRange;
  asOf: string;
  openingBalanceMinor: string;
}

interface DailyTotals {
  income: bigint;
  expenses: bigint;
}

function shiftUtcDate(date: string, days: number): string {
  const timestamp = Date.parse(`${date}T00:00:00.000Z`);

  return new Date(timestamp + days * DAY_IN_MS).toISOString().slice(0, 10);
}

export function calculateDashboard({
  transactions,
  range,
  asOf,
  openingBalanceMinor,
}: CalculateDashboardParams): DashboardResponse {
  const numberOfDays = RANGE_DAYS[range];

  const from = shiftUtcDate(asOf, -(numberOfDays - 1));

  const to = asOf;

  const dailyTotals = new Map<string, DailyTotals>();

  const expenseCategories = new Map<string, bigint>();

  let totalIncome = 0n;
  let totalExpenses = 0n;

  let totalBalance = BigInt(openingBalanceMinor);

  let pendingTransactions = 0;

  const periodTransactions: Transaction[] = [];

  // Include all dates, even dates without transactions.
  for (let index = 0; index < numberOfDays; index++) {
    dailyTotals.set(shiftUtcDate(from, index), {
      income: 0n,
      expenses: 0n,
    });
  }

  for (const transaction of transactions) {
    const date = transaction.occurredAt.slice(0, 10);

    // Exclude transactions after the reporting date.
    if (date > to) {
      continue;
    }

    const isInPeriod = date >= from;

    if (isInPeriod) {
      periodTransactions.push(transaction);

      if (transaction.status === "pending") {
        pendingTransactions++;
      }
    }

    // Only completed transactions affect financial totals.
    if (transaction.status !== "completed") {
      continue;
    }

    const amount = BigInt(transaction.amount.amountMinor);

    // Balance includes all completed transactions
    // up to the reporting date.
    totalBalance += transaction.type === "income" ? amount : -amount;

    // Income and expenses are scoped to the period.
    if (!isInPeriod) {
      continue;
    }

    const daily = dailyTotals.get(date);

    if (transaction.type === "income") {
      totalIncome += amount;

      if (daily) {
        daily.income += amount;
      }
    } else {
      totalExpenses += amount;

      if (daily) {
        daily.expenses += amount;
      }

      const currentCategoryTotal = expenseCategories.get(transaction.categoryId) ?? 0n;

      expenseCategories.set(transaction.categoryId, currentCategoryTotal + amount);
    }
  }

  const cashFlow = Array.from(dailyTotals, ([date, totals]) => ({
    date,
    incomeMinor: totals.income.toString(),
    expensesMinor: totals.expenses.toString(),
  }));

  const expenseBreakdown = Array.from(expenseCategories)
    .sort(([, first], [, second]) => (first === second ? 0 : first > second ? -1 : 1))
    .map(([categoryId, amount]) => ({
      categoryId,
      amountMinor: amount.toString(),
    }));

  const recentTransactions = periodTransactions
    .sort((first, second) => second.occurredAt.localeCompare(first.occurredAt))
    .slice(0, 5)
    .map((transaction) => ({
      id: transaction.id,
      referenceNumber: transaction.referenceNumber,
      type: transaction.type,
      status: transaction.status,
      amount: transaction.amount,
      description: transaction.description,
      occurredAt: transaction.occurredAt,
    }));

  return {
    currency: "USD",

    period: {
      range,
      from,
      to,
    },

    summary: {
      totalBalanceMinor: totalBalance.toString(),

      totalIncomeMinor: totalIncome.toString(),

      totalExpensesMinor: totalExpenses.toString(),

      netCashFlowMinor: (totalIncome - totalExpenses).toString(),

      pendingTransactions,
    },

    cashFlow,
    expenseBreakdown,
    recentTransactions,
  };
}
