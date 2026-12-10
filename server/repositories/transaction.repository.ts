import "server-only";

import type {
  Transaction,
  TransactionStatus,
  TransactionQuery,
  TransactionListResponse,
} from "@/features/transactions/types/transaction.types";

const statuses: TransactionStatus[] = ["completed", "pending", "failed", "reversed"];

const transactions: Transaction[] = Array.from({ length: 100 }, (_, index) => {
  const number = index + 1;

  const date = new Date(Date.UTC(2026, 11, 10 - index)).toISOString();

  const type = index % 2 === 0 ? "income" : "expense";

  return {
    id: `TXN-${1000 + number}`,
    referenceNumber: `REF-${10000 + number}`,

    accountId: `ACC-${(index % 5) + 1}`,
    categoryId: `CAT-${(index % 4) + 1}`,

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
  const { page, pageSize, status } = query;

  const filteredTransactions =
    status === "all"
      ? transactions
      : transactions.filter((transaction) => transaction.status === status);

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
