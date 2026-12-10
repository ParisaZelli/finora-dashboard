import { useTranslations } from "next-intl";
import { Construction } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface ModulePlaceholderProps {
  title: string;
}

export function ModulePlaceholder({ title }: ModulePlaceholderProps) {
  const t = useTranslations("Common");

  return (
    <Card>
      <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Construction className="size-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{title}</h2>

          <p className="max-w-sm text-sm text-muted-foreground">{t("comingSoon")}</p>
        </div>
      </CardContent>
    </Card>
  );
}
