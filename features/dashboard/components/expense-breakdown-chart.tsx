"use client";

import { useLocale, useTranslations } from "next-intl";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

import { formatUsdMinor } from "@/lib/formatters/money";

import { buildExpenseChartData, calculateExpenseShare } from "../utils/chart-data";

import type { ExpenseBreakdownItem } from "../types/dashboard.types";

import { ChartEmptyState } from "./chart-empty-state";

interface ExpenseBreakdownChartProps {
  items: readonly ExpenseBreakdownItem[];
}

export function ExpenseBreakdownChart({ items }: ExpenseBreakdownChartProps) {
  const locale = useLocale();
  const t = useTranslations("Dashboard.charts");

  const direction = locale === "fa" ? "rtl" : "ltr";

  const data = buildExpenseChartData(items);

  const totalMinor = data.reduce((total, item) => total + BigInt(item.amountMinor), 0n).toString();

  const hasData = BigInt(totalMinor) > 0n;

  const canRenderChart = data.every((item) => item.value !== null);

  const percentageFormatter = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });

  function formatShare(amountMinor: string) {
    return percentageFormatter.format(calculateExpenseShare(amountMinor, totalMinor) / 100);
  }

  return (
    <Card className="min-w-0" data-testid="dashboard-expense-chart">
      <CardHeader>
        <h2 className="text-base font-semibold">{t("expenseBreakdown")}</h2>

        <CardDescription>{t("expenseDescription")}</CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5">
        {!hasData || !canRenderChart ? (
          <ChartEmptyState message={t(hasData ? "outOfRange" : "noExpenses")} />
        ) : (
          <div dir="ltr" className="relative h-64 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart accessibilityLayer>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="categoryId"
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="88%"
                  paddingAngle={data.length > 1 ? 2 : 0}
                  cornerRadius={4}
                  stroke="none"
                  isAnimationActive={false}
                />

                <Tooltip
                  content={({ active, payload }) => {
                    if (!active) {
                      return null;
                    }

                    const categoryId: unknown = payload?.[0]?.name;

                    if (typeof categoryId !== "string") {
                      return null;
                    }

                    const item = data.find((entry) => entry.categoryId === categoryId);

                    if (!item) {
                      return null;
                    }

                    return (
                      <div
                        dir={direction}
                        className="space-y-2 rounded-lg border bg-popover p-3 text-xs text-popover-foreground shadow-lg"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="size-2.5 rounded-sm"
                            style={{
                              backgroundColor: item.fill,
                            }}
                          />

                          <p className="font-medium">{t(`categories.${item.labelKey}`)}</p>
                        </div>

                        <bdi className="block text-base font-semibold tabular-nums">
                          {formatUsdMinor(item.amountMinor, locale)}
                        </bdi>

                        <p className="text-muted-foreground">{formatShare(item.amountMinor)}</p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div
              dir={direction}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1"
            >
              <p className="text-xs text-muted-foreground">{t("totalExpenses")}</p>

              <bdi className="max-w-[42%] text-center text-lg font-semibold tabular-nums [overflow-wrap:anywhere]">
                {formatUsdMinor(totalMinor, locale)}
              </bdi>
            </div>
          </div>
        )}

        {/* Category breakdown */}
        {hasData && (
          <ul className="space-y-4">
            {data.map((item) => (
              <li key={item.categoryId} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-sm"
                    style={{
                      backgroundColor: item.fill,
                    }}
                  />

                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium">
                      {t(`categories.${item.labelKey}`)}

                      {item.labelKey === "unknown" && ` (${item.categoryId})`}
                    </p>

                    <bdi className="block text-xs text-muted-foreground tabular-nums">
                      {formatUsdMinor(item.amountMinor, locale)}
                    </bdi>
                  </div>
                </div>

                <bdi className="shrink-0 text-sm font-medium tabular-nums">
                  {formatShare(item.amountMinor)}
                </bdi>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p className="text-sm text-muted-foreground">{t("totalExpenses")}</p>

          <bdi data-testid="dashboard-expense-chart-total" className="font-semibold tabular-nums">
            {formatUsdMinor(totalMinor, locale)}
          </bdi>
        </div>
      </CardContent>
    </Card>
  );
}
