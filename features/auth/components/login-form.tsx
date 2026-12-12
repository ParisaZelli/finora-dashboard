"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";

import { ArrowRight, Eye, LoaderCircle, ShieldCheck, UserRoundCog } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { Role } from "@/features/auth/types/auth.types";

const demoAccounts = [
  {
    id: "demo-admin",
    role: "admin",
    icon: ShieldCheck,
  },
  {
    id: "demo-operator",
    role: "operator",
    icon: UserRoundCog,
  },
  {
    id: "demo-viewer",
    role: "viewer",
    icon: Eye,
  },
] as const;

type DemoAccountId = (typeof demoAccounts)[number]["id"];

export function LoginForm() {
  const locale = useLocale();
  const t = useTranslations("Auth");

  const queryClient = useQueryClient();

  const [accountId, setAccountId] = useState<DemoAccountId>("demo-admin");

  const [isPending, setIsPending] = useState(false);

  const [hasError, setHasError] = useState(false);

  const selectedRole: Role =
    demoAccounts.find((account) => account.id === accountId)?.role ?? "admin";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) return;

    setHasError(false);
    setIsPending(true);

    try {
      const result = await signIn("credentials", {
        accountId,
        redirect: false,
        redirectTo: `/${locale}/dashboard`,
      });

      if (!result?.ok || result.error) {
        setHasError(true);
        setIsPending(false);
        return;
      }

      await queryClient.cancelQueries();
      queryClient.clear();

      window.location.replace(`/${locale}/dashboard`);
    } catch {
      setHasError(true);
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset disabled={isPending} className="space-y-3">
        <legend className="mb-3 text-sm font-medium">{t("selectAccount")}</legend>

        {demoAccounts.map((account) => {
          const Icon = account.icon;

          const selected = account.id === accountId;

          return (
            <label
              key={account.id}
              className={cn(
                "flex cursor-pointer items-center gap-4 rounded-xl border p-4",
                "transition-colors",
                "focus-within:ring-2 focus-within:ring-ring",

                selected ? "border-primary bg-accent/40" : "border-border hover:bg-muted/50",
              )}
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-semibold">{t(`roles.${account.role}`)}</p>

                <p className="text-xs text-muted-foreground">
                  {t(`roleDescriptions.${account.role}`)}
                </p>
              </div>

              <input
                type="radio"
                name="demoAccount"
                value={account.id}
                checked={selected}
                onChange={() => setAccountId(account.id)}
                className="size-4 accent-primary"
              />
            </label>
          );
        })}
      </fieldset>

      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          {t("loginFailed")}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            {t("signingIn")}
          </>
        ) : (
          <>
            {t("continue", {
              role: t(`roles.${selectedRole}`),
            })}

            <ArrowRight className="ms-auto size-4 rtl:rotate-180" aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  );
}
