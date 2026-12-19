import { connection } from "next/server";

import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { dashboardQuerySchema } from "@/features/dashboard/schemas/dashboard.schema";

import { getDashboardData } from "@/server/repositories/dashboard.repository";

const responseHeaders = {
  "Cache-Control": "private, no-store",
};

export async function GET(request: Request) {
  await connection();

  const accessError = await apiPermissionError(PERMISSIONS.DASHBOARD_VIEW);

  if (accessError) {
    return accessError;
  }

  const { searchParams } = new URL(request.url);

  const ranges = searchParams.getAll("range");

  const result = dashboardQuerySchema.safeParse({
    range: ranges.length > 1 ? ranges : ranges[0],
  });

  if (!result.success) {
    return Response.json(
      {
        code: "INVALID_QUERY",
        message: "Invalid dashboard date range.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const dashboard = getDashboardData(result.data);

  return Response.json(dashboard, {
    headers: responseHeaders,
  });
}
