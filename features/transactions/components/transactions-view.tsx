"use client";

import { useState } from "react";

import type { PaginationState } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { DataTable } from "@/components/shared/data-table/data-table";

import { useTransactions } from "../hooks/use-transactions";

import type { Transaction, TransactionQuery } from "../types/transaction.types";

import { useTransactionColumns } from "./transaction-columns";

const EMPTY_TRANSACTIONS: Transaction[] = [];

export function TransactionsView() {
  const t = useTranslations("TransactionsTable");

  const columns = useTransactionColumns();

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const query: TransactionQuery = {
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    status: "all",
  };

  const { data, isPending, isFetching, isPlaceholderData, isError, refetch } =
    useTransactions(query);

  const transactions =
    isPlaceholderData || isError ? EMPTY_TRANSACTIONS : (data?.data ?? EMPTY_TRANSACTIONS);

  return (
    <section className="min-w-0 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>

        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>

        <p className="text-xs text-muted-foreground">{t("demoNotice")}</p>
      </div>

      <DataTable<Transaction>
        columns={columns}
        data={transactions}
        tableLabel={t("title")}
        getRowId={(transaction) => transaction.id}

        pagination={pagination}
        onPaginationChange={setPagination}
        totalRows={data?.meta.totalItems ?? 0}

        enableRowSelection

        initialColumnVisibility={{
          accountId: false,
          categoryId: false,
        }}

        columnLabels={{
          amount: t("amount"),
        }}

        isLoading={isPending || isPlaceholderData}
        isFetching={isFetching}

        error={isError ? t("loadError") : undefined}

        onRetry={() => {
          void refetch();
        }}
      />
    </section>
  );
}
