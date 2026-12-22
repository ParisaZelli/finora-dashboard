import { describe, expect, it } from "vitest";

import {
  DEFAULT_TRANSACTION_QUERY,
  readTransactionQuery,
  serializeTransactionQuery,
} from "@/features/transactions/utils/transaction-url-state";

describe("Transaction URL State", () => {
  it("returns default values for an empty URL", () => {
    const result = readTransactionQuery(new URLSearchParams());

    expect(result.invalid).toBe(false);

    expect(result.query).toMatchObject(DEFAULT_TRANSACTION_QUERY);
  });

  it("restores filters from URL", () => {
    const result = readTransactionQuery(
      new URLSearchParams("status=completed&type=expense&page=2"),
    );

    expect(result.invalid).toBe(false);

    expect(result.query.status).toBe("completed");
    expect(result.query.type).toBe("expense");
    expect(result.query.page).toBe(2);
  });

  it("rejects invalid pagination", () => {
    const result = readTransactionQuery(new URLSearchParams("page=-3"));

    expect(result.invalid).toBe(true);
    expect(result.query.page).toBe(1);
  });

  it("rejects duplicate parameters", () => {
    const result = readTransactionQuery(new URLSearchParams("status=completed&status=pending"));

    expect(result.invalid).toBe(true);
  });

  it("omits default values when serializing", () => {
    const params = serializeTransactionQuery(DEFAULT_TRANSACTION_QUERY);

    expect(params.toString()).toBe("");
  });

  it("preserves sorting and filters", () => {
    const params = serializeTransactionQuery({
      ...DEFAULT_TRANSACTION_QUERY,
      status: "completed",
      type: "expense",
      sortBy: "amount",
      sortOrder: "asc",
    });

    expect(params.get("status")).toBe("completed");
    expect(params.get("type")).toBe("expense");
    expect(params.get("sortBy")).toBe("amount");
    expect(params.get("sortOrder")).toBe("asc");
  });

  it("supports Unicode search values", () => {
    const params = serializeTransactionQuery({
      ...DEFAULT_TRANSACTION_QUERY,
      search: "تراکنش مالی",
    });

    const result = readTransactionQuery(params);

    expect(result.query.search).toBe("تراکنش مالی");
  });

  it("preserves values after serialization and parsing", () => {
    const query = {
      ...DEFAULT_TRANSACTION_QUERY,
      page: 3,
      pageSize: 20,
      status: "completed" as const,
      search: "client",
    };

    const params = serializeTransactionQuery(query);
    const result = readTransactionQuery(params);

    expect(result.invalid).toBe(false);
    expect(result.query).toMatchObject(query);
  });

  it("rejects an inverted date range", () => {
    const result = readTransactionQuery(new URLSearchParams("from=2026-12-10&to=2026-12-01"));

    expect(result.invalid).toBe(true);
  });
});
