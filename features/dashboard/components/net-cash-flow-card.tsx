"use client";

import { useLocale, useTranslations } from "next-intl";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { formatUsdMinor } from "@/lib/formatters/money";
import { cn } from "@/lib/utils";

import { MetricHelp, kpiToneClasses, type KpiTone } from "./kpi-card";

interface NetCashFlowCardProps {
  amountMinor: string;
}

export function NetCashFlowCard({ amountMinor }: NetCashFlowCardProps) {
  const locale = useLocale();

  const t = useTranslations("Dashboard.summary");
  const tKpi = useTranslations("Dashboard.kpi");

  const amount = BigInt(amountMinor);

  const tone: KpiTone = amount > 0n ? "success" : amount < 0n ? "danger" : "neutral";

  const Icon = amount > 0n ? TrendingUp : amount < 0n ? TrendingDown : Minus;

  const description =
    amount > 0n
      ? tKpi("positiveCashFlow")
      : amount < 0n
        ? tKpi("negativeCashFlow")
        : tKpi("neutralCashFlow");

  return (
    <Card className="py-4">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 px-5">
        <div className="flex min-w-0 items-center gap-4">
          <div
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-xl",
              kpiToneClasses[tone],
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1">
              <h2 className="text-sm font-semibold">{t("netCashFlow")}</h2>

              <MetricHelp
                label={tKpi("aboutMetric", {
                  metric: t("netCashFlow"),
                })}
                description={tKpi("netTooltip")}
              />
            </div>

            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>

        <p
          data-testid="dashboard-net-cash-flow"
          className={cn(
            "min-w-0 text-2xl font-semibold tabular-nums [overflow-wrap:anywhere]",
            amount > 0n && "text-success-foreground",
            amount < 0n && "text-destructive",
          )}
        >
          <bdi>{formatUsdMinor(amountMinor, locale)}</bdi>
        </p>
      </CardContent>
    </Card>
  );
}
