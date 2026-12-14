"use client";

import { useFormatter, useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { PageHeader } from "@/components/shared/page-header";

import { cn } from "@/lib/utils";

import { useDashboard } from "../hooks/use-dashboard";

import type { DashboardQuery } from "../types/dashboard.types";

import { DashboardRangeFilter } from "./dashboard-range-filter";

import { DashboardSkeleton } from "./dashboard-skeleton";

interface DashboardContentProps {
  query: DashboardQuery;
}

export function DashboardContent({ query }: DashboardContentProps) {
  const t = useTranslations("Dashboard");
  const tPage = useTranslations("Pages.dashboard");

  const format = useFormatter();

  const { data, isPending, isFetching, isError, refetch } = useDashboard(query);

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="space-y-4 py-8 text-center">
          <p role="alert" className="text-destructive">
            {t("loadError")}
          </p>

          <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            {t("retry")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { summary, period } = data;

  const summaryItems = [
    {
      key: "balance",
      label: t("summary.balance"),
      value: summary.totalBalanceMinor,
    },
    {
      key: "income",
      label: t("summary.income"),
      value: summary.totalIncomeMinor,
    },
    {
      key: "expenses",
      label: t("summary.expenses"),
      value: summary.totalExpensesMinor,
    },
    {
      key: "netCashFlow",
      label: t("summary.netCashFlow"),
      value: summary.netCashFlowMinor,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={tPage("title")}
        description={tPage("description")}
        actions={
          <>
            <DashboardRangeFilter range={query.range} />

            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isFetching}
              aria-label={t("refresh")}
              title={t("refresh")}
              onClick={() => void refetch()}
            >
              <RefreshCw
                aria-hidden="true"
                className={cn("size-4", isFetching && "motion-safe:animate-spin")}
              />
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>
          {t("reportingPeriod")}:{" "}
          <bdi dir="ltr">
            {period.from} – {period.to}
          </bdi>
        </p>

        {isFetching && <p role="status">{t("refreshing")}</p>}
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="text-sm text-destructive">{t("refreshError")}</p>

          <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            {t("retry")}
          </Button>
        </div>
      )}

      {/* Temporary data verification */}
      <p className="text-xs text-muted-foreground">{t("minorUnits")}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryItems.map((item) => (
          <Card key={item.key}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <bdi dir="ltr" className="text-2xl font-semibold tabular-nums">
                {item.value}
              </bdi>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t("summary.pendingTransactions")}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p
              data-testid="dashboard-pending-count"
              className="text-2xl font-semibold tabular-nums"
            >
              {format.number(summary.pendingTransactions)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">{t("cashFlowPoints")}</CardTitle>
          </CardHeader>

          <CardContent>
            <p
              data-testid="dashboard-cash-flow-count"
              className="text-2xl font-semibold tabular-nums"
            >
              {format.number(data.cashFlow.length)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t("expenseCategories")}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {format.number(data.expenseBreakdown.length)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              {t("recentTransactions")}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {format.number(data.recentTransactions.length)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
