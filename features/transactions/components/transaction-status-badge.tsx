"use client";

import { useTranslations } from "next-intl";

import { CheckCircle2, Clock3, CircleX, Undo2, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import type { TransactionStatus } from "../types/transaction.types";

interface StatusConfig {
  icon: LucideIcon;
  className: string;
}

const STATUS_CONFIG: Record<TransactionStatus, StatusConfig> = {
  completed: {
    icon: CheckCircle2,
    className: "bg-success text-success-foreground",
  },

  pending: {
    icon: Clock3,
    className: "bg-warning text-warning-foreground",
  },

  failed: {
    icon: CircleX,
    className: "bg-destructive/10 text-destructive",
  },

  reversed: {
    icon: Undo2,
    className: "bg-muted text-muted-foreground",
  },
};

interface TransactionStatusBadgeProps {
  status: TransactionStatus;
  className?: string;
}

export function TransactionStatusBadge({ status, className }: TransactionStatusBadgeProps) {
  const t = useTranslations("TransactionDisplay.status");

  const config = STATUS_CONFIG[status];

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />

      {t(status)}
    </span>
  );
}
