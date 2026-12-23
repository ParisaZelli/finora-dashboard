"use client";

import { useQuery } from "@tanstack/react-query";

import { transactionApi } from "../services/transaction.api";

import type { TransactionDetails } from "../schemas/transaction-details.schema";

import { transactionKeys } from "./use-transactions";

export function useTransactionDetails(id: string, initialData: TransactionDetails) {
  return useQuery({
    queryKey: transactionKeys.detail(id),

    queryFn: ({ signal }) => transactionApi.getDetails(id, signal),

    initialData,

    staleTime: 0,
  });
}
