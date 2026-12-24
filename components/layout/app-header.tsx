"use client";

import { useTranslations } from "next-intl";

import { PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";

import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

import { AppBreadcrumb } from "./app-breadcrumb";

import type { AuthUser } from "@/features/auth/types/auth.types";

import { LogoutButton } from "@/features/auth/components/logout-button";

interface AppHeaderProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  user: Pick<AuthUser, "name" | "role">;
}

export function AppHeader({ collapsed, onToggleSidebar, user }: AppHeaderProps) {
  const t = useTranslations("Header");
  const tAuth = useTranslations("Auth");

  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-card px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={t("compactSidebar")}
          aria-pressed={collapsed}
          title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          className="hidden shrink-0 lg:inline-flex"
        >
          <SidebarIcon className="size-5 rtl:rotate-180" aria-hidden="true" />
        </Button>

        <div aria-hidden="true" className="hidden h-6 w-px bg-border lg:block" />

        <AppBreadcrumb />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <LanguageSwitcher />

        <ThemeSwitcher />

        <div aria-hidden="true" className="hidden h-8 w-px bg-border md:block" />

        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <div
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground"
          >
            <UserRound className="size-4" />
          </div>

          <div className="sr-only text-start md:not-sr-only md:block">
            <p className="text-sm font-medium">{user.name}</p>

            <p className="text-xs text-muted-foreground">{tAuth(`roles.${user.role}`)}</p>
          </div>

          <span className="sr-only">{t("profile")}</span>
        </Link>

        <LogoutButton />
      </div>
    </header>
  );
}
