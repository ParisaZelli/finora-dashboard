import { connection } from "next/server";

import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { getAccountById } from "@/server/repositories/account.repository";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const responseHeaders = {
  "Cache-Control": "private, no-store",
};

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();

  const accessError = await apiPermissionError(PERMISSIONS.ACCOUNT_VIEW);

  if (accessError) {
    return accessError;
  }

  const { id } = await params;

  const account = getAccountById(id);

  if (!account) {
    return Response.json(
      {
        code: "NOT_FOUND",
        message: "Account not found.",
      },
      {
        status: 404,
        headers: responseHeaders,
      },
    );
  }

  return Response.json(account, {
    headers: responseHeaders,
  });
}
