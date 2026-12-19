import "server-only";

import { dashboardResponseSchema } from "@/features/dashboard/schemas/dashboard.schema";

import type { DashboardQuery, DashboardResponse } from "@/features/dashboard/types/dashboard.types";

import { calculateDashboard } from "@/features/dashboard/utils/calculate-dashboard";

import { DEMO_AS_OF, getAllTransactions } from "./transaction.repository";

// Synthetic opening balance: $100,000.00
const OPENING_BALANCE_MINOR = "10000000";

export function getDashboardData(query: DashboardQuery): DashboardResponse {
  const transactions = getAllTransactions();

  const dashboard = calculateDashboard({
    transactions,

    range: query.range,

    asOf: DEMO_AS_OF,

    openingBalanceMinor: OPENING_BALANCE_MINOR,
  });

  return dashboardResponseSchema.parse(dashboard);
}
