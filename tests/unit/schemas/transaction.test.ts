import { describe, expect, it } from "vitest";

import {
  transactionQuerySchema,
  moneySchema,
} from "@/features/transactions/schemas/transaction.schema";

describe("Transaction query schema", () => {
  it("applies default pagination values", () => {
    const result = transactionQuerySchema.parse({});

    expect(result).toEqual({
      page: 1,
      pageSize: 10,
      status: "all",
    });
  });

  it("converts numeric strings into numbers", () => {
    const result = transactionQuerySchema.parse({
      page: "2",
      pageSize: "20",
      status: "completed",
    });

    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(20);
  });

  it.each([0, -1, 1.5, "invalid"])("rejects invalid page: %s", (page) => {
    expect(transactionQuerySchema.safeParse({ page }).success).toBe(false);
  });

  it("rejects page sizes greater than 100", () => {
    expect(
      transactionQuerySchema.safeParse({
        pageSize: 101,
      }).success,
    ).toBe(false);
  });

  it("rejects unsupported transaction statuses", () => {
    expect(
      transactionQuerySchema.safeParse({
        status: "unknown",
      }).success,
    ).toBe(false);
  });
});

describe("Money schema", () => {
  it("accepts integer minor-unit amounts", () => {
    expect(
      moneySchema.safeParse({
        amountMinor: "125050",
        currency: "USD",
      }).success,
    ).toBe(true);
  });

  it.each(["12.50", "-100", "abc", ""])("rejects invalid amount: %s", (amountMinor) => {
    expect(
      moneySchema.safeParse({
        amountMinor,
        currency: "USD",
      }).success,
    ).toBe(false);
  });

  it("rejects unsupported currencies", () => {
    expect(
      moneySchema.safeParse({
        amountMinor: "1000",
        currency: "INVALID",
      }).success,
    ).toBe(false);
  });
});
