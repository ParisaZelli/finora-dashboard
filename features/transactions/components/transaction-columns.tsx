"use client";

import { useMemo } from "react";

import type { ColumnDef } from "@tanstack/react-table";

import { useFormatter, useTranslations } from "next-intl";

import type { Transaction } from "../types/transaction.types";

import { TransactionStatusBadge } from "./transaction-status-badge";
import { TransactionAmount } from "./transaction-amount";

export function useTransactionColumns() {
  const t = useTranslations("TransactionsTable");
  const format = useFormatter();

  return useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        accessorKey: "referenceNumber",
        header: t("reference"),
        enableHiding: false,

        cell: ({ row }) => (
          <span dir="ltr" className="font-medium tabular-nums">
            {row.original.referenceNumber}
          </span>
        ),
      },

      {
        accessorKey: "description",
        header: t("description"),

        cell: ({ row }) => (
          <span className="block max-w-60 truncate" title={row.original.description}>
            {row.original.description}
          </span>
        ),
      },

      {
        accessorKey: "type",
        header: t("type"),

        cell: ({ row }) => <span>{t(row.original.type)}</span>,
      },

      {
        accessorKey: "status",
        header: t("status"),

        cell: ({ row }) => <TransactionStatusBadge status={row.original.status} />,
      },

      {
        accessorKey: "accountId",
        header: t("account"),

        cell: ({ row }) => <span dir="ltr">{row.original.accountId}</span>,
      },

      {
        accessorKey: "categoryId",
        header: t("category"),

        cell: ({ row }) => <span dir="ltr">{row.original.categoryId}</span>,
      },

      {
        accessorKey: "occurredAt",
        header: t("date"),

        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {format.dateTime(new Date(row.original.occurredAt), {
              dateStyle: "medium",
              timeZone: "UTC",
            })}
          </span>
        ),
      },

      {
        accessorKey: "amount",

        header: () => <span className="block text-end">{t("amount")}</span>,

        cell: ({ row }) => (
          <div className="text-end tabular-nums whitespace-nowrap">
            <TransactionAmount
              amountMinor={row.original.amount.amountMinor}
              type={row.original.type}
              status={"pending"}
            />
          </div>
        ),
      },
    ],
    [t, format],
  );
}
