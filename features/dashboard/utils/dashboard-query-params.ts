import { DEFAULT_DASHBOARD_RANGE } from "../constants/dashboard.constants";

import { dashboardRangeSchema } from "../schemas/dashboard.schema";

import type { DashboardQuery } from "../types/dashboard.types";

export function parseDashboardQuery(range: string | string[] | undefined): DashboardQuery {
  const result = dashboardRangeSchema.safeParse(range);

  return {
    range: result.success ? result.data : DEFAULT_DASHBOARD_RANGE,
  };
}
