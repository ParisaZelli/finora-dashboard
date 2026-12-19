"use client";

import { useLocale, useTranslations } from "next-intl";

import { ArrowDownLeft, ArrowRight, ArrowUpRight, ReceiptText } from "lucide-react";

import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

import { TransactionStatusBadge } from "@/features/transactions/components/transaction-status-badge";

import { TransactionAmount } from "@/features/transactions/components/transaction-amount";

import { formatReportingDate } from "@/lib/formatters/date";
import { cn } from "@/lib/utils";

import type { RecentTransaction } from "../types/dashboard.types";

interface RecentTransactionsTableProps {
  transactions: readonly RecentTransaction[];
}

export function RecentTransactionsTable({ transactions }: RecentTransactionsTableProps) {
  const locale = useLocale();

  const t = useTranslations("Dashboard");

  const tRecent = useTranslations("Dashboard.recent");

  const tType = useTranslations("TransactionDisplay.type");

  return (
    <Card className="min-w-0" data-testid="dashboard-recent-transactions">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold">{t("recentTransactions")}</h2>

          <CardDescription>{tRecent("description")}</CardDescription>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/transactions">
            {tRecent("viewAll")}

            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="min-w-0 px-0">
        {transactions.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <ReceiptText className="size-7" aria-hidden="true" />
            </div>

            <h3 className="text-sm font-medium">{tRecent("emptyTitle")}</h3>

            <p className="max-w-sm text-sm text-muted-foreground">{tRecent("emptyDescription")}</p>
          </div>
        ) : (
          <>
            <div
              role="region"
              aria-label={tRecent("tableLabel")}
              tabIndex={0}
              className="overflow-x-auto focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
            >
              <table className="w-full min-w-[620px] border-collapse text-sm">
                <caption className="sr-only">{tRecent("tableLabel")}</caption>

                <thead className="border-y bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-start font-medium">
                      {tRecent("reference")}
                    </th>

                    <th scope="col" className="px-4 py-3 text-start font-medium">
                      {tRecent("date")}
                    </th>

                    <th scope="col" className="px-4 py-3 text-end font-medium">
                      {tRecent("amount")}
                    </th>

                    <th scope="col" className="px-6 py-3 text-end font-medium">
                      {tRecent("status")}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {transactions.map((transaction) => {
                    const isIncome = transaction.type === "income";

                    const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                    return (
                      <tr key={transaction.id} className="transition-colors hover:bg-muted/30">
                        {/* Transaction reference */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "flex size-10 shrink-0 items-center justify-center rounded-xl",

                                isIncome
                                  ? "bg-success text-success-foreground"
                                  : "bg-info text-info-foreground",
                              )}
                            >
                              <Icon className="size-5" aria-hidden="true" />
                            </div>

                            <div className="min-w-0 space-y-1">
                              <p className="whitespace-nowrap font-medium">
                                <bdi dir="ltr">{transaction.referenceNumber}</bdi>
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {tType(transaction.type)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Transaction date */}
                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          <time dateTime={transaction.occurredAt}>
                            {formatReportingDate(transaction.occurredAt.slice(0, 10), locale)}
                          </time>
                        </td>

                        {/* Transaction amount */}
                        <td className="px-4 py-4 text-end">
                          <TransactionAmount
                            amountMinor={transaction.amount.amountMinor}
                            type={transaction.type}
                            status={transaction.status}
                          />
                        </td>

                        {/* Transaction status */}
                        <td className="px-6 py-4 text-end">
                          <TransactionStatusBadge status={transaction.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t px-6 pt-4">
              <p className="text-xs text-muted-foreground">
                {tRecent("showing", {
                  count: transactions.length,
                })}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
