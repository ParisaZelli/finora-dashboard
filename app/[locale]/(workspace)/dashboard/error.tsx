"use client";

import { useTranslations } from "next-intl";
import { CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

export default function DashboardError() {
  const t = useTranslations("Dashboard");

  return (
    <Card>
      <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <CircleAlert className="size-7" aria-hidden="true" />
        </div>

        <p role="alert" className="text-sm text-muted-foreground">
          {t("serverError")}
        </p>

        <Button variant="outline" onClick={() => window.location.reload()}>
          {t("retry")}
        </Button>
      </CardContent>
    </Card>
  );
}
