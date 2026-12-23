// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  changeTransactionStatus,
  createTransaction,
  getAllTransactions,
  getTransactionDetails,
  importTransactionBatch,
  updateTransaction,
} from "@/server/repositories/transaction.repository";

vi.mock("server-only", () => ({}));

const seed = structuredClone(getAllTransactions());

function makeInput() {
  const transaction = seed[0];

  if (!transaction) {
    throw new Error("Transaction seed is empty.");
  }

  return {
    accountId: transaction.accountId,
    categoryId: transaction.categoryId,
    type: "income" as const,
    amount: {
      amountMinor: "125050",
      currency: "USD" as const,
    },
    description: "Integration test transaction",
    occurredAt: "2026-12-10T12:00:00.000Z",
  };
}

function createPendingTransaction() {
  const result = createTransaction(makeInput());

  if (!result.ok) {
    throw new Error(result.code);
  }

  return result.data;
}

describe("Transaction Repository", () => {
  beforeEach(() => {
    vi.stubGlobal("__finoraTransactions", structuredClone(seed));

    vi.stubGlobal("__finoraTransactionHistory", new Map());

    vi.stubGlobal("__finoraCsvImports", new Map());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates a transaction with pending status", () => {
    const before = getAllTransactions().length;

    const transaction = createPendingTransaction();

    expect(transaction.status).toBe("pending");
    expect(transaction.amount.amountMinor).toBe("125050");

    expect(getAllTransactions()).toHaveLength(before + 1);
  });

  it("rejects a transaction with an invalid account", () => {
    const before = getAllTransactions().length;

    const result = createTransaction({
      ...makeInput(),
      accountId: "INVALID-ACCOUNT",
    });

    expect(result).toMatchObject({
      ok: false,
      code: "INVALID_REFERENCE",
    });

    expect(getAllTransactions()).toHaveLength(before);
  });

  it("updates a pending transaction", () => {
    const transaction = createPendingTransaction();

    const result = updateTransaction(transaction.id, {
      ...makeInput(),
      description: "Updated transaction",
      expectedUpdatedAt: transaction.updatedAt,
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        description: "Updated transaction",
        status: "pending",
      },
    });
  });

  it("rejects an update with a stale version", () => {
    const transaction = createPendingTransaction();

    const originalVersion = transaction.updatedAt;

    const firstUpdate = updateTransaction(transaction.id, {
      ...makeInput(),
      description: "First update",
      expectedUpdatedAt: originalVersion,
    });

    expect(firstUpdate.ok).toBe(true);

    const secondUpdate = updateTransaction(transaction.id, {
      ...makeInput(),
      description: "Stale update",
      expectedUpdatedAt: originalVersion,
    });

    expect(secondUpdate).toMatchObject({
      ok: false,
      code: "CONFLICT",
    });
  });

  it("completes a pending transaction", () => {
    const transaction = createPendingTransaction();

    const result = changeTransactionStatus(transaction.id, {
      status: "completed",
      expectedUpdatedAt: transaction.updatedAt,
    });

    expect(result).toMatchObject({
      ok: true,
      data: {
        status: "completed",
      },
    });
  });

  it("rejects editing a completed transaction", () => {
    const transaction = createPendingTransaction();

    const completed = changeTransactionStatus(transaction.id, {
      status: "completed",
      expectedUpdatedAt: transaction.updatedAt,
    });

    if (!completed.ok) {
      throw new Error(completed.code);
    }

    const result = updateTransaction(transaction.id, {
      ...makeInput(),
      description: "Invalid edit",
      expectedUpdatedAt: completed.data.updatedAt,
    });

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_EDITABLE",
    });
  });

  it("rejects an invalid status transition", () => {
    const transaction = createPendingTransaction();

    const completed = changeTransactionStatus(transaction.id, {
      status: "completed",
      expectedUpdatedAt: transaction.updatedAt,
    });

    if (!completed.ok) {
      throw new Error(completed.code);
    }

    const result = changeTransactionStatus(transaction.id, {
      status: "failed",
      expectedUpdatedAt: completed.data.updatedAt,
    });

    expect(result).toMatchObject({
      ok: false,
      code: "INVALID_TRANSITION",
    });
  });

  it("records transaction creation in history", () => {
    const transaction = createPendingTransaction();

    const details = getTransactionDetails(transaction.id);

    expect(details?.history).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "created",
        }),
      ]),
    );
  });

  it("does not partially import an invalid batch", () => {
    const before = getAllTransactions().length;

    const result = importTransactionBatch("invalid-batch-test", [
      makeInput(),
      {
        ...makeInput(),
        accountId: "INVALID-ACCOUNT",
      },
    ]);

    expect(result).toMatchObject({
      ok: false,
    });

    expect(getAllTransactions()).toHaveLength(before);
  });

  it("does not import the same CSV twice", () => {
    const before = getAllTransactions().length;

    const csv = "duplicate-import-test";

    const first = importTransactionBatch(csv, [makeInput()]);

    expect(first).toMatchObject({
      ok: true,
    });

    expect(getAllTransactions()).toHaveLength(before + 1);

    const second = importTransactionBatch(csv, [makeInput()]);

    expect(second).toMatchObject({
      ok: true,
    });

    expect(getAllTransactions()).toHaveLength(before + 1);
  });
});
