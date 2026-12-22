import { transactionQuerySchema } from "../schemas/transaction.schema";
import type { TransactionQuery } from "../types/transaction.types";

import { parseTransactionSearchParams } from "./parse-transaction-search-params";

export const DEFAULT_TRANSACTION_QUERY: TransactionQuery = {
  page: 1,
  pageSize: 10,
  status: "all",
  sortBy: "occurredAt",
  sortOrder: "desc",
};

export function normalizeTransactionQuery(query: TransactionQuery): TransactionQuery {
  return {
    ...query,
    search: query.search?.trim() || undefined,
    type: query.type === "all" ? undefined : query.type,
    sortBy: query.sortBy ?? "occurredAt",
    sortOrder: query.sortOrder ?? "desc",
  };
}

export function readTransactionQuery(searchParams: URLSearchParams) {
  const result = parseTransactionSearchParams(searchParams);

  if (!result.success) {
    return {
      query: DEFAULT_TRANSACTION_QUERY,
      invalid: true,
    };
  }

  return {
    query: normalizeTransactionQuery(result.data),
    invalid: false,
  };
}

export function serializeTransactionQuery(input: TransactionQuery): URLSearchParams {
  const query = normalizeTransactionQuery(transactionQuerySchema.parse(input));

  const params = new URLSearchParams();

  if (query.page !== 1) {
    params.set("page", String(query.page));
  }

  if (query.pageSize !== 10) {
    params.set("pageSize", String(query.pageSize));
  }

  if (query.status !== "all") {
    params.set("status", query.status);
  }

  if (query.type) {
    params.set("type", query.type);
  }

  if (query.search) {
    params.set("search", query.search);
  }

  if (query.accountId) {
    params.set("accountId", query.accountId);
  }

  if (query.categoryId) {
    params.set("categoryId", query.categoryId);
  }

  if (query.from) {
    params.set("from", query.from);
  }

  if (query.to) {
    params.set("to", query.to);
  }

  if (query.sortBy && query.sortBy !== "occurredAt") {
    params.set("sortBy", query.sortBy);
  }

  if (query.sortOrder && query.sortOrder !== "desc") {
    params.set("sortOrder", query.sortOrder);
  }

  return params;
}
