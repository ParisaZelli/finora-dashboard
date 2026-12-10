"use client";

import { useTranslations } from "next-intl";
import { useSelectedLayoutSegments } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { navigationItems } from "@/config/navigation";

export function AppBreadcrumb() {
  const t = useTranslations("Navigation");
  const tHeader = useTranslations("Header");

  const segments = useSelectedLayoutSegments();

  const activeItem = navigationItems.find((item) => item.segment === segments[0]);

  if (!activeItem) {
    return null;
  }

  const title = t(activeItem.titleKey);

  return (
    <nav aria-label={tHeader("breadcrumb")} className="min-w-0">
      <ol className="flex items-center gap-2 text-sm">
        <li className="hidden text-muted-foreground sm:block">{t("workspace")}</li>

        <li aria-hidden="true" className="hidden sm:block">
          <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />
        </li>

        <li className="truncate font-medium text-foreground">
          {segments.length === 1 ? (
            <span aria-current="page">{title}</span>
          ) : (
            <Link href={activeItem.href} className="hover:underline">
              {title}
            </Link>
          )}
        </li>
      </ol>
    </nav>
  );
}
