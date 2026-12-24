"use client";

import type { ReactNode } from "react";

import { zodResolver } from "@hookform/resolvers/zod";

import { useForm } from "react-hook-form";

import { useTranslations } from "next-intl";

import { Loader2 } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  transactionFormSchema,
  type TransactionFormValues,
  type CreateTransactionInput,
} from "../schemas/transaction-write.schema";

import { minorToUsdInput, usdToMinor } from "../utils/transaction-money";

import { useCreateTransaction, useUpdateTransaction } from "../hooks/use-transaction-mutations";

import type { Transaction } from "../types/transaction.types";

import type { TransactionFilterOptions } from "./transaction-filters";

interface TransactionFormDialogProps {
  transaction?: Transaction;
  options: TransactionFilterOptions;
  onClose: () => void;
}

interface FormFieldProps {
  name: keyof TransactionFormValues;
  label: string;
  error?: string;
  children: ReactNode;
}

const selectClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

function FormField({ name, label, error, children }: FormFieldProps) {
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={`transaction-${name}`} className="text-sm font-medium">
        {label}
      </label>

      {children}

      {error && (
        <p id={`transaction-${name}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function getDefaultValues(transaction?: Transaction): TransactionFormValues {
  if (transaction) {
    return {
      accountId: transaction.accountId,
      categoryId: transaction.categoryId,
      type: transaction.type,

      amount: minorToUsdInput(transaction.amount.amountMinor),

      description: transaction.description,

      occurredOn: transaction.occurredAt.slice(0, 10),
    };
  }

  return {
    accountId: "",
    categoryId: "",
    type: "income",
    amount: "",
    description: "",

    occurredOn: new Date().toISOString().slice(0, 10),
  };
}

export function TransactionFormDialog({
  transaction,
  options,
  onClose,
}: TransactionFormDialogProps) {
  const t = useTranslations("TransactionForm");

  const isEdit = Boolean(transaction);

  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const {
    register,
    handleSubmit,
    setError,

    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),

    defaultValues: getDefaultValues(transaction),

    mode: "onTouched",
  });

  const isPending = isSubmitting || createMutation.isPending || updateMutation.isPending;

  function fieldProps(name: keyof TransactionFormValues) {
    return {
      ...register(name),

      id: `transaction-${name}`,

      "aria-invalid": Boolean(errors[name]),

      "aria-describedby": errors[name] ? `transaction-${name}-error` : undefined,
    };
  }

  async function onSubmit(values: TransactionFormValues) {
    const amountMinor = usdToMinor(values.amount);

    if (amountMinor === null) {
      setError("amount", {
        message: t("invalidAmount"),
      });

      return;
    }

    const occurredAt =
      transaction && values.occurredOn === transaction.occurredAt.slice(0, 10)
        ? transaction.occurredAt
        : `${values.occurredOn}T00:00:00.000Z`;

    const payload: CreateTransactionInput = {
      accountId: values.accountId,

      categoryId: values.categoryId,

      type: values.type,

      amount: {
        amountMinor,
        currency: "USD",
      },

      description: values.description,

      occurredAt,
    };

    try {
      if (transaction) {
        await updateMutation.mutateAsync({
          id: transaction.id,

          payload: {
            ...payload,

            expectedUpdatedAt: transaction.updatedAt,
          },
        });

        toast.success(t("updateSuccess"));
      } else {
        await createMutation.mutateAsync(payload);

        toast.success(t("createSuccess"));
      }

      onClose();
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error ? error.code : undefined;

      const message =
        code === "CONFLICT"
          ? t("conflict")
          : code === "NOT_EDITABLE"
            ? t("notEditable")
            : code === "INVALID_REFERENCE"
              ? t("invalidReference")
              : t("saveError");

      setError("root.server", {
        message,
      });
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
        onEscapeKeyDown={(event) => {
          if (isPending) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (isPending) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{isEdit ? t("editTitle") : t("createTitle")}</DialogTitle>

          <DialogDescription>
            {isEdit ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <fieldset disabled={isPending} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                name="type"
                label={t("type")}
                error={errors.type ? t("required") : undefined}
              >
                <select {...fieldProps("type")} className={selectClassName} required>
                  <option value="income">{t("income")}</option>

                  <option value="expense">{t("expense")}</option>
                </select>
              </FormField>

              <FormField
                name="amount"
                label={t("amount")}
                error={errors.amount ? t("invalidAmount") : undefined}
              >
                <Input
                  {...fieldProps("amount")}
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  dir="ltr"
                  required
                />
              </FormField>

              <FormField
                name="accountId"
                label={t("account")}
                error={errors.accountId ? t("required") : undefined}
              >
                <select {...fieldProps("accountId")} className={selectClassName} required>
                  <option value="">{t("selectAccount")}</option>

                  {options.accountIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                name="categoryId"
                label={t("category")}
                error={errors.categoryId ? t("required") : undefined}
              >
                <select {...fieldProps("categoryId")} className={selectClassName} required>
                  <option value="">{t("selectCategory")}</option>

                  {options.categoryIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField
              name="occurredOn"
              label={t("date")}
              error={errors.occurredOn ? t("invalidDate") : undefined}
            >
              <Input {...fieldProps("occurredOn")} type="date" dir="ltr" required />
            </FormField>

            <FormField
              name="description"
              label={t("description")}
              error={errors.description ? t("invalidDescription") : undefined}
            >
              <Textarea {...fieldProps("description")} rows={3} maxLength={250} required />
            </FormField>
          </fieldset>

          {errors.root?.server?.message && (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {errors.root.server.message}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              {t("cancel")}
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}

              {isEdit ? t("saveChanges") : t("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
