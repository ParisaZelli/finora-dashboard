import { apiPermissionError } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import {
  MAX_EXPORT_ROWS,
  transactionExportSchema,
} from "@/features/transactions/schemas/transaction-csv.schema";

import { buildTransactionsExportCsv } from "@/features/transactions/utils/transaction-csv";

import { filterAndSortTransactions } from "@/features/transactions/utils/query-transactions";

import { getAllTransactions } from "@/server/repositories/transaction.repository";

import { readTransactionWriteBody } from "@/server/transactions/transaction-write-response";

import type { Transaction } from "@/features/transactions/types/transaction.types";

export async function POST(request: Request) {
  const accessError = await apiPermissionError(PERMISSIONS.TRANSACTION_EXPORT);

  if (accessError) {
    return accessError;
  }

  const body = await readTransactionWriteBody(request, transactionExportSchema);

  if (!body.ok) {
    return body.response;
  }

  const allTransactions = getAllTransactions();

  let transactions: Transaction[];

  if (body.data.mode === "filtered") {
    transactions = filterAndSortTransactions(allTransactions, body.data.query);
  } else {
    const rowsById = new Map(allTransactions.map((transaction) => [transaction.id, transaction]));

    transactions = body.data.ids.flatMap((id) => {
      const transaction = rowsById.get(id);

      return transaction ? [transaction] : [];
    });

    if (transactions.length !== body.data.ids.length) {
      return Response.json(
        {
          code: "INVALID_SELECTION",
          message: "Some selected transactions are unavailable.",
        },
        {
          status: 409,
          headers: {
            "Cache-Control": "private, no-store",
          },
        },
      );
    }
  }

  if (transactions.length > MAX_EXPORT_ROWS) {
    return Response.json(
      {
        code: "EXPORT_LIMIT_EXCEEDED",
        message: "Too many transactions to export.",
      },
      {
        status: 422,
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  }

  const csv = buildTransactionsExportCsv(transactions);

  const date = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    status: 200,

    headers: {
      "Content-Type": "text/csv; charset=utf-8",

      "Content-Disposition": `attachment; filename="finora-transactions-${date}.csv"`,

      "Cache-Control": "private, no-store",

      "X-Content-Type-Options": "nosniff",
    },
  });
}
