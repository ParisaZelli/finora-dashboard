"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";

import { Clock, TrendingDown, TrendingUp, Wallet } from "lucide-react";

import { formatUsdMinor } from "@/lib/formatters/money";
import { formatReportingDate } from "@/lib/formatters/date";

import type { DashboardResponse } from "../types/dashboard.types";

import { KpiCard } from "./kpi-card";

interface DashboardKpiGridProps {
  data: DashboardResponse;
}

export function DashboardKpiGrid({ data }: DashboardKpiGridProps) {
  const locale = useLocale();

  const t = useTranslations("Dashboard.summary");
  const tKpi = useTranslations("Dashboard.kpi");

  const format = useFormatter();

  const { summary, period } = data;

  const balanceDate = formatReportingDate(period.to, locale);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        title={t("balance")}
        value={formatUsdMinor(summary.totalBalanceMinor, locale)}
        description={tKpi("balanceDescription", {
          date: balanceDate,
        })}
        icon={Wallet}
        tone="primary"
        tooltip={tKpi("balanceTooltip")}
        tooltipLabel={tKpi("aboutMetric", {
          metric: t("balance"),
        })}
        testId="dashboard-balance"
      />

      <KpiCard
        title={t("income")}
        value={formatUsdMinor(summary.totalIncomeMinor, locale)}
        description={tKpi("incomeDescription")}
        icon={TrendingUp}
        tone="success"
        tooltip={tKpi("incomeTooltip")}
        tooltipLabel={tKpi("aboutMetric", {
          metric: t("income"),
        })}
        testId="dashboard-income"
      />

      <KpiCard
        title={t("expenses")}
        value={formatUsdMinor(summary.totalExpensesMinor, locale)}
        description={tKpi("expensesDescription")}
        icon={TrendingDown}
        tone="info"
        tooltip={tKpi("expensesTooltip")}
        tooltipLabel={tKpi("aboutMetric", {
          metric: t("expenses"),
        })}
        testId="dashboard-expenses"
      />

      <KpiCard
        title={t("pendingTransactions")}
        value={format.number(summary.pendingTransactions)}
        description={tKpi("pendingDescription")}
        icon={Clock}
        tone="warning"
        tooltip={tKpi("pendingTooltip")}
        tooltipLabel={tKpi("aboutMetric", {
          metric: t("pendingTransactions"),
        })}
        testId="dashboard-pending-count"
      />
    </div>
  );
}
