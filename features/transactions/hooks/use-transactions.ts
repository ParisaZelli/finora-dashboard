"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { transactionApi } from "../services/transaction.api";

import type { TransactionQuery } from "../types/transaction.types";

export const transactionKeys = {
  all: ["transactions"] as const,

  lists: () => [...transactionKeys.all, "list"] as const,

  list: (params: TransactionQuery) => [...transactionKeys.lists(), params] as const,

  details: () => [...transactionKeys.all, "detail"] as const,

  detail: (id: string) => [...transactionKeys.details(), id] as const,
};

export function useTransactions(params: TransactionQuery) {
  return useQuery({
    queryKey: transactionKeys.list(params),

    queryFn: ({ signal }) => transactionApi.getList(params, signal),

    placeholderData: keepPreviousData,
  });
}
