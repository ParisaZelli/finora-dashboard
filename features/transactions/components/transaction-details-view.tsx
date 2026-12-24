"use client";

import { useState } from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useFormatter, useLocale, useTranslations } from "next-intl";

import { ArrowLeft, ArrowDownLeft, ArrowUpRight, Loader2, Pencil } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { useTransactionDetails } from "../hooks/use-transaction-details";

import { useChangeTransactionStatus } from "../hooks/use-transaction-mutations";

import type { TransactionDetails } from "../schemas/transaction-details.schema";

import type { Transaction } from "../types/transaction.types";

import {
  getAllowedStatusTargets,
  type TransactionStatusTarget,
} from "../utils/transaction-status-rules";

import { readTransactionQuery, serializeTransactionQuery } from "../utils/transaction-url-state";

import { TransactionStatusBadge } from "./transaction-status-badge";

import { TransactionAmount } from "./transaction-amount";

import { TransactionTimeline } from "./transaction-timeline";

import { TransactionFormDialog } from "./transaction-form-dialog";

import type { TransactionFilterOptions } from "./transaction-filters";

interface TransactionDetailsViewProps {
  initialData: TransactionDetails;
  canEdit: boolean;
  canChangeStatus: boolean;
  filterOptions: TransactionFilterOptions;
}

interface StatusConfirmation {
  target: TransactionStatusTarget;
  expectedUpdatedAt: string;
}

export function TransactionDetailsView({
  initialData,
  canEdit,
  canChangeStatus,
  filterOptions,
}: TransactionDetailsViewProps) {
  const t = useTranslations("TransactionDetails");

  const locale = useLocale();
  const format = useFormatter();
  const searchParams = useSearchParams();

  const [editing, setEditing] = useState<Transaction | null>(null);

  const [confirmation, setConfirmation] = useState<StatusConfirmation | null>(null);

  const { data, isError, isFetching, refetch } = useTransactionDetails(
    initialData.transaction.id,
    initialData,
  );

  const mutation = useChangeTransactionStatus();

  const details = data ?? initialData;
  const transaction = details.transaction;

  // Restore list filters when navigating back.
  const listQuery = readTransactionQuery(new URLSearchParams(searchParams.get("list") ?? "")).query;

  const listSearch = serializeTransactionQuery(listQuery).toString();

  const backHref = listSearch ? `/${locale}/transactions?${listSearch}` : `/${locale}/transactions`;

  const actionLabels = {
    completed: t("markCompleted"),
    failed: t("markFailed"),
    reversed: t("markReversed"),
  };

  const allowedTargets = canChangeStatus ? getAllowedStatusTargets(transaction.status) : [];

  const actionsDisabled = isError || isFetching || mutation.isPending;

  function formatDate(value: string) {
    return format.dateTime(new Date(value), {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
  }

  async function confirmStatusChange() {
    if (!confirmation || actionsDisabled) {
      return;
    }

    try {
      await mutation.mutateAsync({
        id: transaction.id,

        payload: {
          status: confirmation.target,

          expectedUpdatedAt: confirmation.expectedUpdatedAt,
        },
      });

      toast.success(t("statusSuccess"));

      setConfirmation(null);
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error ? error.code : undefined;

      toast.error(
        code === "CONFLICT"
          ? t("conflict")
          : code === "INVALID_TRANSITION"
            ? t("invalidTransition")
            : t("statusError"),
      );

      setConfirmation(null);

      void refetch();
    }
  }

  const fields = [
    {
      label: t("reference"),
      value: transaction.referenceNumber,
    },
    {
      label: t("account"),
      value: transaction.accountId,
    },
    {
      label: t("category"),
      value: transaction.categoryId,
    },
    {
      label: t("date"),
      value: formatDate(transaction.occurredAt),
    },
    {
      label: t("createdAt"),
      value: formatDate(transaction.createdAt),
    },
    {
      label: t("updatedAt"),
      value: formatDate(transaction.updatedAt),
    },
  ];

  const AmountIcon = transaction.type === "income" ? ArrowDownLeft : ArrowUpRight;

  return (
    <section className="space-y-6">
      {/* Back to list */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />

        {t("back")}
      </Link>

      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{t("title")}</h1>

          <p dir="ltr" className="w-fit text-sm text-muted-foreground">
            {transaction.referenceNumber}
          </p>

          <p className="text-xs text-muted-foreground">{t("demoNotice")}</p>
        </div>

        <TransactionStatusBadge status={transaction.status} />
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-destructive/10 p-4"
        >
          <p className="text-sm text-destructive">{t("loadError")}</p>

          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            {t("retry")}
          </Button>
        </div>
      )}

      {/* Amount card */}
      <div className="flex items-center gap-4 rounded-xl border bg-card p-6">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <AmountIcon className="size-6" aria-hidden="true" />
        </div>

        <div className="flex-1 space-y-1">
          <p className="text-sm text-muted-foreground">{t("amount")}</p>

          <div className="text-3xl font-semibold tabular-nums">
            <TransactionAmount
              amountMinor={transaction.amount.amountMinor}
              type={transaction.type}
              status={"pending"}
            />
          </div>
        </div>

        <span className="rounded-md bg-secondary px-3 py-1 text-sm">{t(transaction.type)}</span>
      </div>

      {/* Information and timeline */}
      <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
        <section className="space-y-5 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">{t("information")}</h2>

          <dl className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className="space-y-1">
                <dt className="text-sm text-muted-foreground">{field.label}</dt>

                <dd className="text-sm font-medium break-words">{field.value}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-2 border-t pt-4">
            <p className="text-sm text-muted-foreground">{t("description")}</p>

            <p className="text-sm break-words whitespace-pre-wrap">{transaction.description}</p>
          </div>
        </section>

        <TransactionTimeline history={details.history} />
      </div>

      {/* Available actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {canEdit && transaction.status === "pending" && (
          <Button
            variant="outline"
            disabled={actionsDisabled}
            onClick={() => setEditing(transaction)}
          >
            <Pencil className="size-4" aria-hidden="true" />

            {t("edit")}
          </Button>
        )}

        {allowedTargets.map((target) => (
          <Button
            key={target}
            variant={target === "completed" ? "default" : "destructive"}
            disabled={actionsDisabled}
            onClick={() =>
              setConfirmation({
                target,

                expectedUpdatedAt: transaction.updatedAt,
              })
            }
          >
            {actionLabels[target]}
          </Button>
        ))}
      </div>

      {/* Existing edit form */}
      {editing && (
        <TransactionFormDialog
          key={editing.id}
          transaction={editing}
          options={filterOptions}
          onClose={() => setEditing(null)}
        />
      )}

      {/* Status confirmation */}
      <AlertDialog
        open={confirmation !== null}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) {
            setConfirmation(null);
          }
        }}
      >
        <AlertDialogContent
          onEscapeKeyDown={(event) => {
            if (mutation.isPending) {
              event.preventDefault();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirmTitle")}</AlertDialogTitle>

            <AlertDialogDescription>
              {confirmation
                ? t("confirmDescription", {
                    action: actionLabels[confirmation.target],

                    reference: transaction.referenceNumber,
                  })
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutation.isPending}>{t("cancel")}</AlertDialogCancel>

            <Button
              variant={confirmation?.target === "completed" ? "default" : "destructive"}
              disabled={actionsDisabled}
              onClick={() => {
                void confirmStatusChange();
              }}
            >
              {mutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}

              {t("confirm")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
