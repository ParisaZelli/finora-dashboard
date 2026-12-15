import { Info, type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { cn } from "@/lib/utils";

export type KpiTone = "primary" | "success" | "info" | "warning" | "danger" | "neutral";

export const kpiToneClasses: Record<KpiTone, string> = {
  primary: "bg-accent text-accent-foreground",

  success: "bg-success text-success-foreground",

  info: "bg-info text-info-foreground",

  warning: "bg-warning text-warning-foreground",

  danger: "bg-destructive/10 text-destructive",

  neutral: "bg-muted text-muted-foreground",
};

interface MetricHelpProps {
  label: string;
  description: string;
}

export function MetricHelp({ label, description }: MetricHelpProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Info className="size-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>

      <TooltipContent className="max-w-64 text-start">
        <p>{description}</p>
      </TooltipContent>
    </Tooltip>
  );
}

interface KpiCardProps {
  title: string;
  value: string;
  description: string;

  icon: LucideIcon;
  tone?: KpiTone;

  tooltip: string;
  tooltipLabel: string;

  testId?: string;
}

export function KpiCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "primary",
  tooltip,
  tooltipLabel,
  testId,
}: KpiCardProps) {
  return (
    <Card className="min-w-0 gap-0 py-5 transition-shadow hover:shadow-md">
      <CardContent className="flex h-full flex-col gap-4 px-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>

            <MetricHelp label={tooltipLabel} description={tooltip} />
          </div>

          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              kpiToneClasses[tone],
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </div>
        </div>

        <div className="space-y-2">
          <p
            data-testid={testId}
            className="text-2xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]"
          >
            <bdi>{value}</bdi>
          </p>

          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
