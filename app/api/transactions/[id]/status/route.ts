import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { changeTransactionStatusSchema } from "@/features/transactions/schemas/transaction-details.schema";

import { changeTransactionStatus } from "@/server/repositories/transaction.repository";

import {
  readTransactionWriteBody,
  transactionWriteResponse,
} from "@/server/transactions/transaction-write-response";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_CHANGE_STATUS);

  if (accessError) {
    return accessError;
  }

  const { id } = await context.params;

  const body = await readTransactionWriteBody(request, changeTransactionStatusSchema);

  if (!body.ok) {
    return body.response;
  }

  const result = changeTransactionStatus(id, body.data);

  return transactionWriteResponse(result);
}
