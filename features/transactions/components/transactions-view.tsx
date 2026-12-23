"use client";

import { useCallback, useEffect, useState } from "react";

import type { OnChangeFn, PaginationState, SortingState } from "@tanstack/react-table";

import { useTranslations } from "next-intl";

import { DataTable } from "@/components/shared/data-table/data-table";

import { useTransactions } from "../hooks/use-transactions";
import { useTransactionQueryState } from "../hooks/use-transaction-query-state";

import type { Transaction, TransactionQuery } from "../types/transaction.types";

import { readTransactionQuery, serializeTransactionQuery } from "../utils/transaction-url-state";

import { useTransactionColumns } from "./transaction-columns";

import { TransactionFilters, type TransactionFilterOptions } from "./transaction-filters";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { TransactionFormDialog } from "./transaction-form-dialog";

import { TransactionCsvActions } from "./transaction-csv-actions";

interface TransactionsViewProps {
  filterOptions: TransactionFilterOptions;

  canCreate: boolean;
  canEdit: boolean;
  canExport: boolean;
  canImport: boolean;
}

type TransactionDialogState =
  | {
      mode: "create";
    }
  | {
      mode: "edit";
      transaction: Transaction;
    }
  | null;

const EMPTY_TRANSACTIONS: Transaction[] = [];

export function TransactionsView({
  filterOptions,
  canCreate,
  canEdit,
  canExport,
  canImport,
}: TransactionsViewProps) {
  const t = useTranslations("TransactionsTable");

  const filterT = useTranslations("TransactionFilters");

  const [dialog, setDialog] = useState<TransactionDialogState>(null);

  const handleEdit = useCallback(
    (transaction: Transaction) => {
      if (!canEdit || transaction.status !== "pending") {
        return;
      }

      setDialog({
        mode: "edit",
        transaction,
      });
    },
    [canEdit],
  );

  const columns = useTransactionColumns(canEdit, handleEdit);

  const { query, invalid, updateQuery, resetFilters } = useTransactionQueryState();

  const pagination: PaginationState = {
    pageIndex: query.page - 1,
    pageSize: query.pageSize,
  };

  const sorting: SortingState = [
    {
      id: query.sortBy ?? "occurredAt",
      desc: query.sortOrder !== "asc",
    },
  ];

  const { data, isPending, isFetching, isPlaceholderData, isError, refetch } =
    useTransactions(query);

  const selectionScope = serializeTransactionQuery(query).toString();

  const transactions =
    isPlaceholderData || isError ? EMPTY_TRANSACTIONS : (data?.data ?? EMPTY_TRANSACTIONS);

  const handleSearch = useCallback(
    (value: string) => {
      updateQuery({
        search: value || undefined,
        page: 1,
      });
    },
    [updateQuery],
  );

  const handleFiltersChange = useCallback(
    (patch: Partial<TransactionQuery>) => {
      return updateQuery({
        ...patch,
        page: 1,
      });
    },
    [updateQuery],
  );

  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = typeof updater === "function" ? updater(pagination) : updater;

    updateQuery({
      page: next.pageIndex + 1,
      pageSize: next.pageSize,
    });
  };

  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;

    const sort = next[0];

    if (
      !sort ||
      (sort.id !== "occurredAt" && sort.id !== "amount" && sort.id !== "referenceNumber")
    ) {
      return;
    }

    updateQuery({
      sortBy: sort.id,
      sortOrder: sort.desc ? "desc" : "asc",
      page: 1,
    });
  };

  useEffect(() => {
    if (invalid || !data || isPlaceholderData || isFetching || isError) {
      return;
    }

    const lastPage = Math.max(1, data.meta.totalPages);

    if (query.page <= lastPage) {
      return;
    }

    const current = readTransactionQuery(new URLSearchParams(window.location.search));

    const currentScope = serializeTransactionQuery(current.query).toString();

    if (currentScope === selectionScope) {
      updateQuery({ page: lastPage }, "replace");
    }
  }, [
    data,
    invalid,
    isPlaceholderData,
    isFetching,
    isError,
    query.page,
    selectionScope,
    updateQuery,
  ]);

  return (
    <section className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>

          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>

          <p className="text-xs text-muted-foreground">{t("demoNotice")}</p>
        </div>

        {canCreate && (
          <Button onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" aria-hidden="true" />

            {t("newTransaction")}
          </Button>
        )}
      </div>

      {invalid && (
        <p role="alert" className="rounded-lg bg-warning p-3 text-sm text-warning-foreground">
          {filterT("invalidQuery")}
        </p>
      )}

      <TransactionFilters
        query={query}
        options={filterOptions}
        onSearch={handleSearch}
        onChange={handleFiltersChange}
        onReset={resetFilters}
      />

      <DataTable<Transaction>
        columns={columns}
        data={transactions}
        tableLabel={t("title")}

        getRowId={(transaction) => transaction.id}

        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        totalRows={data?.meta.totalItems ?? 0}

        renderToolbarActions={(selectedRows) => (
          <TransactionCsvActions
            query={query}

            selectedIds={selectedRows.map((transaction) => transaction.id)}

            options={filterOptions}

            canExport={canExport}
            canImport={canImport}

            disabled={isPending || isFetching || isPlaceholderData || isError}
          />
        )}

        sorting={sorting}
        onSortingChange={handleSortingChange}

        selectionScope={selectionScope}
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

      {dialog && (
        <TransactionFormDialog
          key={dialog.mode === "edit" ? dialog.transaction.id : "create"}

          transaction={dialog.mode === "edit" ? dialog.transaction : undefined}

          options={filterOptions}

          onClose={() => setDialog(null)}
        />
      )}
    </section>
  );
}
