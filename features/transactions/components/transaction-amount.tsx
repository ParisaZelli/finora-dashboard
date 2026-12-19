"use client";

import { useLocale } from "next-intl";

import { formatUsdMinor } from "@/lib/formatters/money";
import { cn } from "@/lib/utils";

import type { TransactionStatus, TransactionType } from "../types/transaction.types";

interface TransactionAmountProps {
  amountMinor: string;
  type: TransactionType;
  status: TransactionStatus;
  className?: string;
}

export function TransactionAmount({
  amountMinor,
  type,
  status,
  className,
}: TransactionAmountProps) {
  const locale = useLocale();

  const amount = BigInt(amountMinor);

  const signedAmount = type === "expense" ? -amount : amount;

  const isCompleted = status === "completed";

  const isCompletedIncome = isCompleted && type === "income" && amount > 0n;

  return (
    <bdi
      className={cn(
        "font-medium tabular-nums [overflow-wrap:anywhere]",

        isCompletedIncome && "text-success-foreground",

        !isCompleted && "text-muted-foreground",

        className,
      )}
    >
      {formatUsdMinor(signedAmount.toString(), locale, "exceptZero")}
    </bdi>
  );
}
