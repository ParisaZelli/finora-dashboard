import { fetchJson } from "@/lib/http/http-client";

import { transactionListResponseSchema } from "../schemas/transaction.schema";

import type { TransactionQuery } from "../types/transaction.types";

import { transactionSchema } from "../schemas/transaction.schema";

import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "../schemas/transaction-write.schema";

import {
  transactionDetailsSchema,
  type ChangeTransactionStatusInput,
} from "../schemas/transaction-details.schema";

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

  getDetails: (id: string, signal?: AbortSignal) =>
    fetchJson(`/api/transactions/${encodeURIComponent(id)}`, transactionDetailsSchema, { signal }),

  changeStatus: (id: string, payload: ChangeTransactionStatusInput) =>
    fetchJson(`/api/transactions/${encodeURIComponent(id)}/status`, transactionSchema, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }),

  create: (payload: CreateTransactionInput) =>
    fetchJson("/api/transactions", transactionSchema, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateTransactionInput) =>
    fetchJson(`/api/transactions/${encodeURIComponent(id)}`, transactionSchema, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }),
};
