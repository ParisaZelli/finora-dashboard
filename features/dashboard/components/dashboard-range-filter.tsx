"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";

import type { DashboardRange } from "../types/dashboard.types";

const ranges: readonly DashboardRange[] = ["7d", "30d"];

interface DashboardRangeFilterProps {
  range: DashboardRange;
}

export function DashboardRangeFilter({ range }: DashboardRangeFilterProps) {
  const t = useTranslations("Dashboard.range");

  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  function handleRangeChange(nextRange: DashboardRange) {
    if (nextRange === range) {
      return;
    }

    const params = new URLSearchParams(window.location.search);

    params.set("range", nextRange);

    startTransition(() => {
      router.push(`/dashboard?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <div
      role="group"
      aria-label={t("label")}
      aria-busy={isPending}
      className="inline-flex items-center gap-1 rounded-lg border bg-card p-1"
    >
      {ranges.map((item) => (
        <Button
          key={item}
          type="button"
          size="sm"
          variant={item === range ? "default" : "ghost"}
          aria-pressed={item === range}
          disabled={isPending}
          onClick={() => handleRangeChange(item)}
        >
          {t(item)}
        </Button>
      ))}
    </div>
  );
}
