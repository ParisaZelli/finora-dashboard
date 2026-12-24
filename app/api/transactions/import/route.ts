import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { transactionImportSchema } from "@/features/transactions/schemas/transaction-csv.schema";

import { parseTransactionCsv } from "@/features/transactions/utils/transaction-csv";

import {
  getAllTransactions,
  importTransactionBatch,
} from "@/server/repositories/transaction.repository";

import { MAX_CSV_JSON_BYTES } from "@/server/transactions/read-limited-json";

import { readTransactionWriteBody } from "@/server/transactions/transaction-write-response";

const headers = {
  "Cache-Control": "private, no-store",
};

export async function POST(request: Request) {
  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_IMPORT);

  if (accessError) {
    return accessError;
  }

  const body = await readTransactionWriteBody(request, transactionImportSchema, MAX_CSV_JSON_BYTES);

  if (!body.ok) {
    return body.response;
  }

  const transactions = getAllTransactions();

  const options = {
    accountIds: Array.from(new Set(transactions.map((item) => item.accountId))),

    categoryIds: Array.from(new Set(transactions.map((item) => item.categoryId))),
  };

  const preview = parseTransactionCsv(body.data.csv, options);

  if (preview.issues.length > 0) {
    return Response.json(
      {
        ok: false,
        code: "CSV_VALIDATION_ERROR",
        message: "Invalid CSV records.",
        issues: preview.issues,
      },
      {
        status: 422,
        headers,
      },
    );
  }

  const result = importTransactionBatch(
    body.data.csv,

    preview.records.map((record) => record.payload),
  );

  if (!result.ok) {
    return Response.json(
      {
        ok: false,
        code: "CSV_VALIDATION_ERROR",
        message: "Invalid transaction references.",

        issues: [
          {
            row: preview.records[result.invalidIndex]?.row ?? null,

            field: null,
            code: "invalidReference",
          },
        ],
      },
      {
        status: 422,
        headers,
      },
    );
  }

  return Response.json(result, {
    status: result.alreadyImported ? 200 : 201,
    headers,
  });
}
