"use client";

import { useLocale, useTranslations } from "next-intl";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

import { formatUsdMinor } from "@/lib/formatters/money";
import { formatReportingDate } from "@/lib/formatters/date";

import { CASH_FLOW_COLORS } from "../constants/chart.constants";

import { buildCashFlowChartData } from "../utils/chart-data";

import type { CashFlowPoint } from "../types/dashboard.types";

import { ChartEmptyState } from "./chart-empty-state";

interface CashFlowChartProps {
  points: readonly CashFlowPoint[];
}

export function CashFlowChart({ points }: CashFlowChartProps) {
  const locale = useLocale();
  const t = useTranslations("Dashboard.charts");

  const direction = locale === "fa" ? "rtl" : "ltr";

  const data = buildCashFlowChartData(points);

  const canRenderChart = data.every((point) => point.income !== null && point.expenses !== null);

  const hasData = points.some(
    (point) => BigInt(point.incomeMinor) > 0n || BigInt(point.expensesMinor) > 0n,
  );

  const axisFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  });

  const dateFormatter = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    calendar: "gregory",
    timeZone: "UTC",
  });

  function formatAxisDate(date: string) {
    return dateFormatter.format(new Date(`${date}T00:00:00.000Z`));
  }

  return (
    <Card className="min-w-0" data-testid="dashboard-cash-flow-chart">
      <CardHeader>
        <h2 className="text-base font-semibold">{t("cashFlow")}</h2>

        <CardDescription>{t("cashFlowDescription")}</CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5">
        {!hasData || !canRenderChart ? (
          <ChartEmptyState message={t(hasData ? "outOfRange" : "noCashFlow")} />
        ) : (
          <div dir="ltr" className="h-72 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={data}
                accessibilityLayer
                barGap={3}
                barCategoryGap="24%"
                margin={{
                  top: 8,
                  right: 12,
                  bottom: 0,
                  left: 0,
                }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />

                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={12}
                  minTickGap={24}
                  tick={{
                    fill: "var(--muted-foreground)",
                    fontSize: 11,
                  }}
                  tickFormatter={formatAxisDate}
                />

                <YAxis
                  width={72}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "var(--muted-foreground)",
                    fontSize: 11,
                  }}
                  tickFormatter={(value: number) => axisFormatter.format(value)}
                />

                <Tooltip
                  cursor={{
                    fill: "var(--muted)",
                    fillOpacity: 0.65,
                  }}
                  content={({ active, label }) => {
                    if (!active || typeof label !== "string") {
                      return null;
                    }

                    const point = points.find((item) => item.date === label);

                    if (!point) {
                      return null;
                    }

                    return (
                      <div
                        dir={direction}
                        className="min-w-44 space-y-3 rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-lg"
                      >
                        <p className="font-semibold">{formatReportingDate(point.date, locale)}</p>

                        <div className="flex items-center justify-between gap-5">
                          <span className="flex items-center gap-2">
                            <span
                              className="size-2.5 rounded-sm"
                              style={{
                                backgroundColor: CASH_FLOW_COLORS.income,
                              }}
                            />

                            {t("income")}
                          </span>

                          <bdi className="font-medium tabular-nums">
                            {formatUsdMinor(point.incomeMinor, locale)}
                          </bdi>
                        </div>

                        <div className="flex items-center justify-between gap-5">
                          <span className="flex items-center gap-2">
                            <span
                              className="size-2.5 rounded-sm"
                              style={{
                                backgroundColor: CASH_FLOW_COLORS.expenses,
                              }}
                            />

                            {t("expenses")}
                          </span>

                          <bdi className="font-medium tabular-nums">
                            {formatUsdMinor(point.expensesMinor, locale)}
                          </bdi>
                        </div>
                      </div>
                    );
                  }}
                />

                <Bar
                  dataKey="income"
                  name={t("income")}
                  fill={CASH_FLOW_COLORS.income}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />

                <Bar
                  dataKey="expenses"
                  name={t("expenses")}
                  fill={CASH_FLOW_COLORS.expenses}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-sm"
              style={{
                backgroundColor: CASH_FLOW_COLORS.income,
              }}
            />

            {t("income")}
          </div>

          <div className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-sm"
              style={{
                backgroundColor: CASH_FLOW_COLORS.expenses,
              }}
            />

            {t("expenses")}
          </div>
        </div>

        {/* Accessible financial data */}
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer rounded-sm text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring">
            {t("viewData")}
          </summary>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="p-3 text-start">
                    {t("date")}
                  </th>

                  <th scope="col" className="p-3 text-end">
                    {t("income")}
                  </th>

                  <th scope="col" className="p-3 text-end">
                    {t("expenses")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {points.map((point) => (
                  <tr key={point.date} className="border-t">
                    <td className="p-3">{formatReportingDate(point.date, locale)}</td>

                    <td className="p-3 text-end tabular-nums">
                      <bdi>{formatUsdMinor(point.incomeMinor, locale)}</bdi>
                    </td>

                    <td className="p-3 text-end tabular-nums">
                      <bdi>{formatUsdMinor(point.expensesMinor, locale)}</bdi>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
