"use client";

import { useMemo } from "react";

import type { ColumnDef } from "@tanstack/react-table";

import { useFormatter, useTranslations, useLocale } from "next-intl";

import type { Transaction } from "../types/transaction.types";

import { TransactionStatusBadge } from "./transaction-status-badge";
import { TransactionAmount } from "./transaction-amount";

import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function useTransactionColumns(
  canEdit: boolean,
  onEdit: (transaction: Transaction) => void,
) {
  const t = useTranslations("TransactionsTable");
  const format = useFormatter();
  const locale = useLocale();

  const searchParams = useSearchParams();

  const listQuery = searchParams.toString();

  return useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        accessorKey: "referenceNumber",

        header: t("reference"),

        enableHiding: false,
        enableSorting: true,
        sortDescFirst: false,

        cell: ({ row }) => {
          const params = new URLSearchParams();

          if (listQuery) {
            params.set("list", listQuery);
          }

          const query = params.toString();

          const path = `/${locale}/transactions/${encodeURIComponent(row.original.id)}`;

          const href = query ? `${path}?${query}` : path;

          return (
            <Link
              href={href}
              prefetch={false}
              dir="ltr"
              className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`${t("viewDetails")} ${row.original.referenceNumber}`}
            >
              {row.original.referenceNumber}
            </Link>
          );
        },
      },

      {
        accessorKey: "description",
        header: t("description"),
        enableSorting: false,

        cell: ({ row }) => (
          <span className="block max-w-60 truncate" title={row.original.description}>
            {row.original.description}
          </span>
        ),
      },

      {
        accessorKey: "type",
        header: t("type"),
        enableSorting: false,

        cell: ({ row }) => <span>{t(row.original.type)}</span>,
      },

      {
        accessorKey: "status",
        header: t("status"),
        enableSorting: false,

        cell: ({ row }) => <TransactionStatusBadge status={row.original.status} />,
      },

      {
        accessorKey: "accountId",
        header: t("account"),
        enableSorting: false,

        cell: ({ row }) => <span dir="ltr">{row.original.accountId}</span>,
      },

      {
        accessorKey: "categoryId",
        header: t("category"),
        enableSorting: false,

        cell: ({ row }) => <span dir="ltr">{row.original.categoryId}</span>,
      },

      {
        accessorKey: "occurredAt",
        header: t("date"),
        enableSorting: true,
        sortDescFirst: true,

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

        enableSorting: true,
        sortDescFirst: true,

        header: () => <span className="block text-end">{t("amount")}</span>,

        cell: ({ row }) => (
          <div className="text-end tabular-nums whitespace-nowrap">
            <TransactionAmount
              amountMinor={row.original.amount.amountMinor}
              type={row.original.type}
              status={"completed"}
            />
          </div>
        ),
      },

      ...(canEdit
        ? [
            {
              id: "actions",

              header: t("actions"),

              enableHiding: false,

              enableSorting: false,

              cell: ({ row }) =>
                row.original.status === "pending" ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(row.original)}
                    aria-label={`${t("edit")} ${row.original.referenceNumber}`}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </Button>
                ) : null,
            } satisfies ColumnDef<Transaction>,
          ]
        : []),
    ],
    [t, format, canEdit, onEdit, locale, listQuery],
  );
}
