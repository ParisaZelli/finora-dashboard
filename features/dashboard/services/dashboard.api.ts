import { fetchJson } from "@/lib/http/http-client";

import { dashboardResponseSchema } from "../schemas/dashboard.schema";

import type { DashboardQuery } from "../types/dashboard.types";

export const dashboardApi = {
  getOverview(query: DashboardQuery, signal?: AbortSignal) {
    const searchParams = new URLSearchParams({
      range: query.range,
    });

    return fetchJson(`/api/dashboard?${searchParams.toString()}`, dashboardResponseSchema, {
      signal,
    });
  },
};
