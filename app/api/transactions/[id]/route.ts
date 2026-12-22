import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { updateTransactionSchema } from "@/features/transactions/schemas/transaction-write.schema";

import { updateTransaction } from "@/server/repositories/transaction.repository";

import {
  readTransactionWriteBody,
  transactionWriteResponse,
} from "@/server/transactions/transaction-write-response";

interface TransactionRouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(request: Request, context: TransactionRouteContext) {
  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_EDIT);

  if (accessError) {
    return accessError;
  }

  const { id } = await context.params;

  const body = await readTransactionWriteBody(request, updateTransactionSchema);

  if (!body.ok) {
    return body.response;
  }

  const result = updateTransaction(id, body.data);

  return transactionWriteResponse(result);
}
