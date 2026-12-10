"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Check, Languages } from "lucide-react";

import { usePathname, useRouter } from "@/i18n/navigation";

import type { AppLocale } from "@/i18n/routing";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const languages: {
  value: AppLocale;
  label: string;
}[] = [
  {
    value: "en",
    label: "English",
  },
  {
    value: "fa",
    label: "فارسی",
  },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Header");

  const router = useRouter();
  const pathname = usePathname();

  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (nextLocale: AppLocale) => {
    if (locale === nextLocale) {
      return;
    }

    const query = window.location.search.slice(1);

    startTransition(() => {
      router.replace(
        {
          pathname,
          query,
        },
        {
          locale: nextLocale,
          scroll: false,
        },
      );
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={isPending}
          aria-label={t("language")}
          title={t("language")}
        >
          <Languages className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-36">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.value}
            onSelect={() => handleLanguageChange(language.value)}
          >
            <span lang={language.value} dir="auto">
              {language.label}
            </span>

            {locale === language.value && (
              <Check className="ms-auto size-4 text-primary" aria-label="Selected" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
