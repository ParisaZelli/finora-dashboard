"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { transactionApi } from "../services/transaction.api";

import type { UpdateTransactionInput } from "../schemas/transaction-write.schema";

import { transactionKeys } from "./use-transactions";

function useInvalidateTransactionData() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: transactionKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      }),
    ]);
  };
}

export function useCreateTransaction() {
  const invalidate = useInvalidateTransactionData();

  return useMutation({
    mutationFn: transactionApi.create,

    retry: false,

    onSuccess: invalidate,
  });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidateTransactionData();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTransactionInput }) =>
      transactionApi.update(id, payload),

    retry: false,

    onSuccess: invalidate,
  });
}
