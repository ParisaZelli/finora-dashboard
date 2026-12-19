import type { z } from "zod";

import type {
  dashboardRangeSchema,
  dashboardQuerySchema,
  dashboardPeriodSchema,
  dashboardSummarySchema,
  cashFlowPointSchema,
  expenseBreakdownItemSchema,
  recentTransactionSchema,
  dashboardResponseSchema,
} from "../schemas/dashboard.schema";

export type DashboardRange = z.infer<typeof dashboardRangeSchema>;

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;

export type DashboardPeriod = z.infer<typeof dashboardPeriodSchema>;

export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;

export type CashFlowPoint = z.infer<typeof cashFlowPointSchema>;

export type ExpenseBreakdownItem = z.infer<typeof expenseBreakdownItemSchema>;

export type RecentTransaction = z.infer<typeof recentTransactionSchema>;

export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
