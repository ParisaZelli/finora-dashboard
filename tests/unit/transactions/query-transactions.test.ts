import { describe, expect, it } from "vitest";

import { transactionQuerySchema } from "@/features/transactions/schemas/transaction.schema";

import { filterAndSortTransactions } from "@/features/transactions/utils/query-transactions";

import { parseTransactionSearchParams } from "@/features/transactions/utils/parse-transaction-search-params";

import type { Transaction } from "@/features/transactions/types/transaction.types";

const transactions: Transaction[] = [
  {
    id: "TXN-1",
    referenceNumber: "REF-1",
    accountId: "ACC-1",
    categoryId: "CAT-1",
    type: "income",
    status: "completed",
    amount: {
      amountMinor: "10000",
      currency: "USD",
    },
    description: "Client payment",
    occurredAt: "2026-12-10T10:00:00.000Z",
    createdAt: "2026-12-10T10:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "TXN-2",
    referenceNumber: "REF-2",
    accountId: "ACC-2",
    categoryId: "CAT-2",
    type: "expense",
    status: "pending",
    amount: {
      amountMinor: "900",
      currency: "USD",
    },
    description: "Operational expense",
    occurredAt: "2026-12-08T10:00:00.000Z",
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:00:00.000Z",
  },
];

describe("Transaction query logic", () => {
  it("filters transactions by status", () => {
    const query = transactionQuerySchema.parse({
      status: "completed",
    });

    const result = filterAndSortTransactions(transactions, query);

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("TXN-1");
  });

  it("filters transactions by type", () => {
    const query = transactionQuerySchema.parse({
      type: "expense",
    });

    const result = filterAndSortTransactions(transactions, query);

    expect(result).toHaveLength(1);
    expect(result[0]?.type).toBe("expense");
  });

  it("searches descriptions case-insensitively", () => {
    const query = transactionQuerySchema.parse({
      search: "CLIENT",
    });

    const result = filterAndSortTransactions(transactions, query);

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("TXN-1");
  });

  it("sorts financial amounts numerically", () => {
    const query = transactionQuerySchema.parse({
      sortBy: "amount",
      sortOrder: "asc",
    });

    const result = filterAndSortTransactions(transactions, query);

    expect(result.map((item) => item.id)).toEqual(["TXN-2", "TXN-1"]);
  });

  it("filters transactions by inclusive UTC date range", () => {
    const query = transactionQuerySchema.parse({
      from: "2026-12-10",
      to: "2026-12-10",
    });

    const result = filterAndSortTransactions(transactions, query);

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("TXN-1");
  });

  it("does not mutate the source transactions", () => {
    const query = transactionQuerySchema.parse({
      sortBy: "amount",
      sortOrder: "asc",
    });

    filterAndSortTransactions(transactions, query);

    expect(transactions.map((item) => item.id)).toEqual(["TXN-1", "TXN-2"]);
  });

  it("returns an empty result when no records match", () => {
    const query = transactionQuerySchema.parse({
      search: "non-existent-transaction",
    });

    expect(filterAndSortTransactions(transactions, query)).toEqual([]);
  });
});

describe("Transaction query validation", () => {
  it("rejects an invalid date range", () => {
    const result = transactionQuerySchema.safeParse({
      from: "2026-12-10",
      to: "2026-12-01",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid page size", () => {
    const result = transactionQuerySchema.safeParse({
      pageSize: 1000,
    });

    expect(result.success).toBe(false);
  });

  it("rejects duplicate query parameters", () => {
    const result = parseTransactionSearchParams(new URLSearchParams("page=1&page=2"));

    expect(result.success).toBe(false);
  });

  it("rejects unknown query parameters", () => {
    const result = parseTransactionSearchParams(new URLSearchParams("unknown=value"));

    expect(result.success).toBe(false);
  });
});
