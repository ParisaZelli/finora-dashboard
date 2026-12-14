"use client";

import { useQuery } from "@tanstack/react-query";

import { dashboardKeys, DASHBOARD_STALE_TIME } from "../constants/dashboard.constants";

import { dashboardApi } from "../services/dashboard.api";

import type { DashboardQuery } from "../types/dashboard.types";

export function useDashboard(query: DashboardQuery) {
  return useQuery({
    queryKey: dashboardKeys.overview(query.range),

    queryFn: ({ signal }) => dashboardApi.getOverview(query, signal),

    staleTime: DASHBOARD_STALE_TIME,
  });
}
