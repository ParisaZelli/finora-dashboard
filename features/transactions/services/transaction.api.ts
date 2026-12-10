import { fetchJson } from "@/lib/http/http-client";

import { transactionListResponseSchema } from "../schemas/transaction.schema";

import type { TransactionQuery } from "../types/transaction.types";

export const transactionApi = {
  getList(params: TransactionQuery, signal?: AbortSignal) {
    const searchParams = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      status: params.status,
    });

    return fetchJson(
      `/api/transactions?${searchParams.toString()}`,
      transactionListResponseSchema,
      { signal },
    );
  },
};
