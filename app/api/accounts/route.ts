import { connection } from "next/server";

import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { getAccountList } from "@/server/repositories/account.repository";

import { parseAccountSearchParams } from "@/features/accounts/utils/parse-account-search-params";

const responseHeaders = {
  "Cache-Control": "private, no-store",
};

export async function GET(request: Request) {
  await connection();

  const accessError = await apiPermissionError(PERMISSIONS.ACCOUNT_VIEW);

  if (accessError) {
    return accessError;
  }

  const { searchParams } = new URL(request.url);

  const query = parseAccountSearchParams(searchParams);

  if (!query) {
    return Response.json(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid account query parameters.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const result = getAccountList(query);

  return Response.json(result, {
    headers: responseHeaders,
  });
}
