import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

export async function GET() {
  const accessError = await apiPermissionError(PERMISSIONS.RECONCILIATION_VIEW);

  if (accessError) {
    return accessError;
  }

  return Response.json(
    {
      data: [],
      meta: {
        page: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      },
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
