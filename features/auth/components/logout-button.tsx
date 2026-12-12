"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

import { useLocale, useTranslations } from "next-intl";

import { useQueryClient } from "@tanstack/react-query";

import { LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const locale = useLocale();
  const t = useTranslations("Auth");

  const queryClient = useQueryClient();

  const [isPending, setIsPending] = useState(false);

  const [hasError, setHasError] = useState(false);

  async function handleLogout() {
    if (isPending) return;

    setIsPending(true);
    setHasError(false);

    try {
      await queryClient.cancelQueries();
      queryClient.clear();

      await signOut({
        redirectTo: `/${locale}/login`,
      });
    } catch {
      setHasError(true);
      setIsPending(false);
    }
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={isPending}
        aria-label={t("logout")}
        title={t("logout")}
        onClick={() => void handleLogout()}
      >
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4 rtl:rotate-180" />
        )}
      </Button>

      {hasError && (
        <p
          role="alert"
          className="absolute end-0 top-full z-50 mt-2 w-48 rounded-md border bg-popover p-3 text-xs text-destructive shadow-md"
        >
          {t("logoutFailed")}
        </p>
      )}
    </div>
  );
}
