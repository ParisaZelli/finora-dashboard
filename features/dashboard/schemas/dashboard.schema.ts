import { z } from "zod";

import { transactionSchema } from "@/features/transactions/schemas/transaction.schema";

const unsignedMinorAmountSchema = z.string().regex(/^\d+$/);

const signedMinorAmountSchema = z.string().regex(/^-?\d+$/);

export const dashboardRangeSchema = z.enum(["7d", "30d"]);

export const dashboardQuerySchema = z.object({
  range: dashboardRangeSchema.default("30d"),
});

export const dashboardPeriodSchema = z.object({
  range: dashboardRangeSchema,
  from: z.iso.date(),
  to: z.iso.date(),
});

export const dashboardSummarySchema = z.object({
  totalBalanceMinor: signedMinorAmountSchema,

  totalIncomeMinor: unsignedMinorAmountSchema,

  totalExpensesMinor: unsignedMinorAmountSchema,

  netCashFlowMinor: signedMinorAmountSchema,

  pendingTransactions: z.number().int().nonnegative(),
});

export const cashFlowPointSchema = z.object({
  date: z.iso.date(),

  incomeMinor: unsignedMinorAmountSchema,

  expensesMinor: unsignedMinorAmountSchema,
});

export const expenseBreakdownItemSchema = z.object({
  categoryId: z.string(),

  amountMinor: unsignedMinorAmountSchema,
});

export const recentTransactionSchema = transactionSchema.pick({
  id: true,
  referenceNumber: true,
  type: true,
  status: true,
  amount: true,
  description: true,
  occurredAt: true,
});

export const dashboardResponseSchema = z.object({
  currency: z.literal("USD"),

  period: dashboardPeriodSchema,

  summary: dashboardSummarySchema,

  cashFlow: z.array(cashFlowPointSchema),

  expenseBreakdown: z.array(expenseBreakdownItemSchema),

  recentTransactions: z.array(recentTransactionSchema),
});
