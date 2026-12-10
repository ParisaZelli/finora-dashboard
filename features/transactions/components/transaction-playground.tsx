"use client";

import { useState } from "react";
import { useFormatter } from "next-intl";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { useUiStore } from "@/providers/ui-store-provider";

import { ApiError } from "@/lib/http/api-error";
import { cn } from "@/lib/utils";

import { useTransactions } from "../hooks/use-transactions";

import { transactionQuerySchema } from "../schemas/transaction.schema";

import type { TransactionQuery } from "../types/transaction.types";

export function TransactionPlayground() {
  const format = useFormatter();

  const [params, setParams] = useState<TransactionQuery>({
    page: 1,
    pageSize: 10,
    status: "all",
  });

  const density = useUiStore((state) => state.tableDensity);

  const setDensity = useUiStore((state) => state.setTableDensity);

  const { data, error, isPending, isFetching, isError, isPlaceholderData, refetch } =
    useTransactions(params);

  const changeStatus = (value: string) => {
    const result = transactionQuerySchema.shape.status.safeParse(value);

    if (!result.success) {
      return;
    }

    setParams((previous) => ({
      ...previous,
      page: 1,
      status: result.data,
    }));
  };

  const changePage = (page: number) => {
    setParams((previous) => ({
      ...previous,
      page,
    }));
  };

  return (
    <Card>
      <CardContent className="space-y-5">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            Status
            <select
              value={params.status}
              onChange={(event) => changeStatus(event.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3"
            >
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="reversed">Reversed</option>
            </select>
          </label>

          <Button
            variant="outline"
            onClick={() => setDensity(density === "compact" ? "comfortable" : "compact")}
          >
            Density: {density}
          </Button>

          <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Loading indicator */}
        <p role="status" className="text-xs text-muted-foreground">
          {isFetching ? "Fetching transactions..." : "Ready"}
        </p>

        {/* Error state */}
        {isError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-4"
          >
            <p className="text-sm font-medium text-destructive">
              {error instanceof ApiError
                ? `Request failed: ${error.code}`
                : "Unable to load transactions."}
            </p>

            <Button
              className="mt-3"
              variant="outline"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {/* Initial loading */}
        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {data && data.data.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">No transactions found.</p>
        )}

        {/* Table */}
        {data && data.data.length > 0 && (
          <div className="overflow-x-auto rounded-lg border" aria-busy={isFetching}>
            <table className="w-full text-start text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-start">Reference</th>

                  <th className="p-3 text-start">Type</th>

                  <th className="p-3 text-end">Amount</th>

                  <th className="p-3 text-start">Status</th>
                </tr>
              </thead>

              <tbody>
                {data.data.map((transaction) => (
                  <tr key={transaction.id} className="border-t hover:bg-muted/40">
                    <td
                      className={cn("px-3 font-medium", density === "compact" ? "py-1.5" : "py-3")}
                    >
                      {transaction.referenceNumber}
                    </td>

                    <td className="px-3 capitalize">{transaction.type}</td>

                    <td className="px-3 text-end tabular-nums">
                      {format.number(Number(transaction.amount.amountMinor) / 100, {
                        style: "currency",
                        currency: transaction.amount.currency,
                      })}
                    </td>

                    <td className="px-3">
                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize",

                          transaction.status === "completed" &&
                            "border-transparent bg-success text-success-foreground",

                          transaction.status === "pending" &&
                            "border-transparent bg-warning text-warning-foreground",

                          transaction.status === "failed" &&
                            "border-destructive/20 text-destructive",
                        )}
                      >
                        {transaction.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {data.meta.totalPages === 0
                ? "0 pages"
                : `Page ${data.meta.page} of ${data.meta.totalPages}`}
              {" · "}
              {data.meta.totalItems} transactions
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                disabled={params.page <= 1 || isPlaceholderData}
                onClick={() => changePage(params.page - 1)}
              >
                Previous
              </Button>

              <Button
                variant="outline"
                disabled={params.page >= data.meta.totalPages || isPlaceholderData}
                onClick={() => changePage(params.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
