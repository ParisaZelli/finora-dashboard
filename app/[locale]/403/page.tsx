import { ShieldAlert } from "lucide-react";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { buttonVariants } from "@/components/ui/button";

export default function ForbiddenPage() {
  const t = useTranslations("Auth");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-10" aria-hidden="true" />
        </div>

        <p className="text-5xl font-bold tabular-nums">403</p>

        <h1 className="text-2xl font-semibold">{t("forbiddenTitle")}</h1>

        <p className="text-sm leading-relaxed text-muted-foreground">{t("forbiddenDescription")}</p>

        <Link
          href="/dashboard"
          className={buttonVariants({
            variant: "default",
          })}
        >
          {t("backToDashboard")}
        </Link>
      </div>
    </main>
  );
}
