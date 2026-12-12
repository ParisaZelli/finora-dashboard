import type { Metadata } from "next";
import { Suspense } from "react";

import { getLocale, getTranslations } from "next-intl/server";

import { redirect } from "next/navigation";

import { LoginForm } from "@/features/auth/components/login-form";

import { LanguageSwitcher } from "@/components/shared/language-switcher";

import { ThemeSwitcher } from "@/components/shared/theme-switcher";

import { getCurrentUser } from "@/server/auth/session";

import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Login",
};

async function LoginContent() {
  const user = await getCurrentUser();
  const locale = await getLocale();

  if (user) {
    redirect(`/${locale}/dashboard`);
  }

  const t = await getTranslations("Auth");

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-sidebar-primary text-2xl font-bold text-sidebar-primary-foreground">
            f.
          </div>

          <span className="text-3xl font-semibold">finora.</span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h1 className="text-5xl leading-tight font-semibold">{t("description")}</h1>

          <div className="h-1 w-20 rounded-full bg-sidebar-primary" />
        </div>

        <p className="text-sm text-sidebar-foreground/60">Finora — Financial Operations Platform</p>

        <div
          aria-hidden="true"
          className="absolute -end-32 -bottom-32 size-96 rounded-full bg-sidebar-primary/10 blur-3xl"
        />
      </section>

      {/* Login panel */}
      <section className="flex flex-col bg-background p-6 lg:p-10">
        <div className="flex justify-end gap-3">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md space-y-8">
            <div className="space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight">{t("welcome")}</h2>

              <p className="text-sm leading-relaxed text-muted-foreground">{t("demoNotice")}</p>
            </div>

            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center">
          <Skeleton className="h-96 w-full max-w-md" />
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
