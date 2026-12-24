import { connection } from "next/server";

import { parseTransactionSearchParams } from "@/features/transactions/utils/parse-transaction-search-params";
import { apiPermissionError } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getTransactionList } from "@/server/repositories/transaction.repository";

import { createTransactionSchema } from "@/features/transactions/schemas/transaction-write.schema";

import { createTransaction } from "@/server/repositories/transaction.repository";

import {
  readTransactionWriteBody,
  transactionWriteResponse,
} from "@/server/transactions/transaction-write-response";

const responseHeaders = {
  "Cache-Control": "private, no-store",
};

export async function GET(request: Request) {
  await connection();

  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_VIEW);

  if (accessError) {
    return accessError;
  }

  const { searchParams } = new URL(request.url);

  const result = parseTransactionSearchParams(searchParams);

  if (!result.success) {
    return Response.json(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid transaction query parameters.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const data = getTransactionList(result.data);

  return Response.json(data, {
    status: 200,
    headers: responseHeaders,
  });
}

export async function POST(request: Request) {
  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_CREATE);

  if (accessError) {
    return accessError;
  }

  const body = await readTransactionWriteBody(request, createTransactionSchema);

  if (!body.ok) {
    return body.response;
  }

  const result = createTransaction(body.data);

  return transactionWriteResponse(result, 201);
}
