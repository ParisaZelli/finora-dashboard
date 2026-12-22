"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { transactionQuerySchema } from "../schemas/transaction.schema";
import type { TransactionQuery } from "../types/transaction.types";

import { readTransactionQuery, serializeTransactionQuery } from "../utils/transaction-url-state";

type HistoryMode = "push" | "replace";

export function useTransactionQueryState() {
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  const { query, invalid } = useMemo(
    () => readTransactionQuery(new URLSearchParams(search)),
    [search],
  );

  const updateQuery = useCallback(
    (patch: Partial<TransactionQuery>, mode: HistoryMode = "push"): boolean => {
      const url = new URL(window.location.href);

      const { query: currentQuery } = readTransactionQuery(url.searchParams);

      const result = transactionQuerySchema.safeParse({
        ...currentQuery,
        ...patch,
      });

      if (!result.success) {
        return false;
      }

      const params = serializeTransactionQuery(result.data);

      url.search = params.toString();

      if (url.href === window.location.href) {
        return true;
      }

      const href = `${url.pathname}${url.search}${url.hash}`;

      if (mode === "replace") {
        window.history.replaceState(null, "", href);
      } else {
        window.history.pushState(null, "", href);
      }

      return true;
    },
    [],
  );

  const resetFilters = useCallback(() => {
    updateQuery({
      page: 1,
      status: "all",
      type: undefined,
      search: undefined,
      accountId: undefined,
      categoryId: undefined,
      from: undefined,
      to: undefined,
    });
  }, [updateQuery]);

  return {
    query,
    invalid,
    updateQuery,
    resetFilters,
  };
}
