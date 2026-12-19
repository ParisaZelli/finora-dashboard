"use client";

import { useLocale, useTranslations } from "next-intl";

import { CalendarDays, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

import { TooltipProvider } from "@/components/ui/tooltip";

import { PageHeader } from "@/components/shared/page-header";

import { formatReportingDate } from "@/lib/formatters/date";
import { cn } from "@/lib/utils";

import { useDashboard } from "../hooks/use-dashboard";

import type { DashboardQuery } from "../types/dashboard.types";

import { DashboardRangeFilter } from "./dashboard-range-filter";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { DashboardKpiGrid } from "./dashboard-kpi-grid";
import { NetCashFlowCard } from "./net-cash-flow-card";

import { DashboardCharts } from "./dashboard-charts";

import { RecentTransactionsTable } from "./recent-transactions-table";

interface DashboardContentProps {
  query: DashboardQuery;
}

export function DashboardContent({ query }: DashboardContentProps) {
  const locale = useLocale();

  const t = useTranslations("Dashboard");
  const tPage = useTranslations("Pages.dashboard");

  const { data, isPending, isFetching, isError, refetch } = useDashboard(query);

  if (isPending) {
    return <DashboardSkeleton />;
  }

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

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-chart-1" />

        {t("demoNotice")}
      </p>

      {!data ? (
        <Card>
          <CardContent className="space-y-4 py-8 text-center">
            <p role="alert" className="text-sm text-destructive">
              {t("loadError")}
            </p>

            <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
              {t("retry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <div className="flex flex-wrap items-center gap-2">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />

              <span>{t("reportingPeriod")}:</span>

              <span
                data-testid="dashboard-reporting-period"
                className="font-medium text-foreground"
              >
                <bdi>{formatReportingDate(data.period.from, locale)}</bdi>

                {" – "}

                <bdi>{formatReportingDate(data.period.to, locale)}</bdi>
              </span>
            </div>

            {isFetching && (
              <p role="status" className="text-xs">
                {t("refreshing")}
              </p>
            )}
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

          <TooltipProvider>
            <DashboardKpiGrid data={data} />

            <NetCashFlowCard amountMinor={data.summary.netCashFlowMinor} />
          </TooltipProvider>

          <DashboardCharts data={data} />

          <RecentTransactionsTable transactions={data.recentTransactions} />
        </>
      )}
    </div>
  );
}
