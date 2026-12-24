import "server-only";

import { randomUUID } from "node:crypto";

import type { Transaction } from "@/features/transactions/types/transaction.types";

import type { TransactionHistoryEvent } from "@/features/transactions/schemas/transaction-details.schema";

const historyGlobal = globalThis as typeof globalThis & {
  __finoraTransactionHistory?: Map<string, TransactionHistoryEvent[]>;
};

function getHistoryStore() {
  if (!historyGlobal.__finoraTransactionHistory) {
    historyGlobal.__finoraTransactionHistory = new Map();
  }

  return historyGlobal.__finoraTransactionHistory;
}

export function getTransactionHistory(transaction: Transaction): TransactionHistoryEvent[] {
  const history = getHistoryStore().get(transaction.id);

  if (history) {
    return [...history];
  }

  // Existing demo transactions have no recorded event history.
  return [
    {
      id: `snapshot-${transaction.id}`,
      kind: "snapshot",
      at: null,
      status: transaction.status,
    },
  ];
}

export function recordTransactionCreated(transaction: Transaction): void {
  getHistoryStore().set(transaction.id, [
    {
      id: randomUUID(),
      kind: "created",
      at: transaction.createdAt,
      status: transaction.status,
    },
  ]);
}

export function recordTransactionEdited(previous: Transaction, updated: Transaction): void {
  const history = getTransactionHistory(previous);

  getHistoryStore().set(previous.id, [
    ...history,
    {
      id: randomUUID(),
      kind: "edited",
      at: updated.updatedAt,
      status: updated.status,
    },
  ]);
}

export function recordTransactionStatusChanged(previous: Transaction, updated: Transaction): void {
  const history = getTransactionHistory(previous);

  getHistoryStore().set(previous.id, [
    ...history,
    {
      id: randomUUID(),
      kind: "status_changed",
      at: updated.updatedAt,
      fromStatus: previous.status,
      toStatus: updated.status,
    },
  ]);
}
