import type { DashboardRange } from "../types/dashboard.types";

export const DEFAULT_DASHBOARD_RANGE: DashboardRange = "30d";

export const DASHBOARD_STALE_TIME = 60_000;

export const dashboardKeys = {
  all: ["dashboard"] as const,

  overview: (range: DashboardRange) => [...dashboardKeys.all, "overview", range] as const,
};
