import "server-only";

import type {
  Transaction,
  TransactionStatus,
  TransactionQuery,
  TransactionListResponse,
} from "@/features/transactions/types/transaction.types";

import { filterAndSortTransactions } from "@/features/transactions/utils/query-transactions";

export const DEMO_AS_OF = "2026-12-10";

const statuses: TransactionStatus[] = ["completed", "pending", "failed", "reversed"];

const transactions: Transaction[] = Array.from({ length: 100 }, (_, index) => {
  const number = index + 1;

  const date = new Date(
    Date.parse(`${DEMO_AS_OF}T00:00:00.000Z`) - index * 86_400_000,
  ).toISOString();

  const type = Math.floor(index / 4) % 2 === 0 ? "income" : "expense";

  return {
    id: `TXN-${1000 + number}`,
    referenceNumber: `REF-${10000 + number}`,

    accountId: `ACC-${(index % 5) + 1}`,
    categoryId: `CAT-${(Math.floor(index / 8) % 4) + 1}`,

    type,

    status: statuses[index % statuses.length] ?? "pending",

    amount: {
      amountMinor: String(number * 1375),
      currency: "USD",
    },

    description: type === "income" ? "Client payment" : "Operational expense",

    occurredAt: date,
    createdAt: date,
    updatedAt: date,
  };
});

export function getTransactionList(query: TransactionQuery): TransactionListResponse {
  const { page, pageSize } = query;

  const filteredTransactions = filterAndSortTransactions(getAllTransactions(), query);

  const totalItems = filteredTransactions.length;

  const totalPages = Math.ceil(totalItems / pageSize);

  const startIndex = (page - 1) * pageSize;

  const data = filteredTransactions.slice(startIndex, startIndex + pageSize);

  return {
    data,
    meta: {
      page,
      pageSize,
      totalItems,
      totalPages,
    },
  };
}

export function getAllTransactions(): readonly Transaction[] {
  return transactions;
}
