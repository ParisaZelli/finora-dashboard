import { fetchJson } from "@/lib/http/http-client";

import { transactionListResponseSchema } from "../schemas/transaction.schema";

import type { TransactionQuery } from "../types/transaction.types";

export const transactionApi = {
  getList(params: TransactionQuery, signal?: AbortSignal) {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }

    return fetchJson(
      `/api/transactions?${searchParams.toString()}`,
      transactionListResponseSchema,
      { signal },
    );
  },
};
