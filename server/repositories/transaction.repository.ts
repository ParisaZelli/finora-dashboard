import "server-only";

import type {
  Transaction,
  TransactionStatus,
  TransactionQuery,
  TransactionListResponse,
} from "@/features/transactions/types/transaction.types";

import { transactionSchema } from "@/features/transactions/schemas/transaction.schema";

import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "@/features/transactions/schemas/transaction-write.schema";

import { filterAndSortTransactions } from "@/features/transactions/utils/query-transactions";

import type {
  ChangeTransactionStatusInput,
  TransactionDetails,
} from "@/features/transactions/schemas/transaction-details.schema";

import { canTransitionStatus } from "@/features/transactions/utils/transaction-status-rules";

import {
  getTransactionHistory,
  recordTransactionCreated,
  recordTransactionEdited,
  recordTransactionStatusChanged,
} from "@/server/transactions/transaction-history";

export const DEMO_AS_OF = "2026-12-10";

const statuses: TransactionStatus[] = ["completed", "pending", "failed", "reversed"];

const demoGlobal = globalThis as typeof globalThis & {
  __finoraTransactions?: Transaction[];
};

function getTransactionStore(): Transaction[] {
  if (!demoGlobal.__finoraTransactions) {
    demoGlobal.__finoraTransactions = [...transactions];
  }

  return demoGlobal.__finoraTransactions;
}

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
  return getTransactionStore();
}

export type TransactionWriteResult =
  | {
      ok: true;
      data: Transaction;
    }
  | {
      ok: false;
      code: "INVALID_REFERENCE" | "NOT_FOUND" | "NOT_EDITABLE" | "CONFLICT" | "INVALID_TRANSITION";
    };

function hasValidReferences(
  rows: readonly Transaction[],
  accountId: string,
  categoryId: string,
): boolean {
  const accountExists = rows.some((row) => row.accountId === accountId);

  const categoryExists = rows.some((row) => row.categoryId === categoryId);

  return accountExists && categoryExists;
}

export function createTransaction(input: CreateTransactionInput): TransactionWriteResult {
  const rows = getTransactionStore();

  if (!hasValidReferences(rows, input.accountId, input.categoryId)) {
    return {
      ok: false,
      code: "INVALID_REFERENCE",
    };
  }

  const nextReference =
    rows.reduce((maximum, row) => {
      const sequence = Number(row.referenceNumber.replace("REF-", ""));

      return Number.isSafeInteger(sequence) ? Math.max(maximum, sequence) : maximum;
    }, 10000) + 1;

  const now = new Date().toISOString();

  const transaction = transactionSchema.parse({
    ...input,

    id: `TXN-${nextReference - 9000}`,

    referenceNumber: `REF-${nextReference}`,

    status: "pending",

    createdAt: now,
    updatedAt: now,
  });

  rows.push(transaction);
  recordTransactionCreated(transaction);

  return {
    ok: true,
    data: transaction,
  };
}

export function updateTransaction(
  id: string,
  input: UpdateTransactionInput,
): TransactionWriteResult {
  const rows = getTransactionStore();

  const index = rows.findIndex((row) => row.id === id);

  const current = rows[index];

  if (!current) {
    return {
      ok: false,
      code: "NOT_FOUND",
    };
  }

  if (current.status !== "pending") {
    return {
      ok: false,
      code: "NOT_EDITABLE",
    };
  }

  if (current.updatedAt !== input.expectedUpdatedAt) {
    return {
      ok: false,
      code: "CONFLICT",
    };
  }

  if (!hasValidReferences(rows, input.accountId, input.categoryId)) {
    return {
      ok: false,
      code: "INVALID_REFERENCE",
    };
  }

  const { expectedUpdatedAt, ...changes } = input;

  const updatedAt = new Date(Math.max(Date.now(), Date.parse(expectedUpdatedAt) + 1)).toISOString();

  const updatedTransaction = transactionSchema.parse({
    ...current,
    ...changes,
    updatedAt,
  });

  rows[index] = updatedTransaction;

  recordTransactionEdited(current, updatedTransaction);

  return {
    ok: true,
    data: updatedTransaction,
  };
}

export function getTransactionDetails(id: string): TransactionDetails | undefined {
  const transaction = getAllTransactions().find((item) => item.id === id);

  if (!transaction) {
    return undefined;
  }

  return {
    transaction,
    history: getTransactionHistory(transaction),
  };
}

export function changeTransactionStatus(
  id: string,
  input: ChangeTransactionStatusInput,
): TransactionWriteResult {
  const rows = getTransactionStore();

  const index = rows.findIndex((item) => item.id === id);

  const current = rows[index];

  if (!current) {
    return {
      ok: false,
      code: "NOT_FOUND",
    };
  }

  if (current.updatedAt !== input.expectedUpdatedAt) {
    return {
      ok: false,
      code: "CONFLICT",
    };
  }

  if (!canTransitionStatus(current.status, input.status)) {
    return {
      ok: false,
      code: "INVALID_TRANSITION",
    };
  }

  const updatedAt = new Date(Math.max(Date.now(), Date.parse(current.updatedAt) + 1)).toISOString();

  const updatedTransaction = transactionSchema.parse({
    ...current,
    status: input.status,
    updatedAt,
  });

  rows[index] = updatedTransaction;

  recordTransactionStatusChanged(current, updatedTransaction);

  return {
    ok: true,
    data: updatedTransaction,
  };
}
