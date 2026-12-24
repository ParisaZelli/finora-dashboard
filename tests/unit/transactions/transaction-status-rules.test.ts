import { describe, expect, it } from "vitest";

import {
  canTransitionStatus,
  getAllowedStatusTargets,
} from "@/features/transactions/utils/transaction-status-rules";

import { changeTransactionStatusSchema } from "@/features/transactions/schemas/transaction-details.schema";

describe("Transaction status rules", () => {
  it("allows pending to completed", () => {
    expect(canTransitionStatus("pending", "completed")).toBe(true);
  });

  it("allows pending to failed", () => {
    expect(canTransitionStatus("pending", "failed")).toBe(true);
  });

  it("allows completed to reversed", () => {
    expect(canTransitionStatus("completed", "reversed")).toBe(true);
  });

  it("rejects pending to reversed", () => {
    expect(canTransitionStatus("pending", "reversed")).toBe(false);
  });

  it("rejects completed to failed", () => {
    expect(canTransitionStatus("completed", "failed")).toBe(false);
  });

  it("rejects changes to failed transactions", () => {
    expect(getAllowedStatusTargets("failed")).toEqual([]);
  });

  it("rejects changes to reversed transactions", () => {
    expect(getAllowedStatusTargets("reversed")).toEqual([]);
  });

  it("rejects pending as a status target", () => {
    const result = changeTransactionStatusSchema.safeParse({
      status: "pending",

      expectedUpdatedAt: "2026-12-10T00:00:00.000Z",
    });

    expect(result.success).toBe(false);
  });

  it("requires the current transaction version", () => {
    const result = changeTransactionStatusSchema.safeParse({
      status: "completed",
    });

    expect(result.success).toBe(false);
  });
});
