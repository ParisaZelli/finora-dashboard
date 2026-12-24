import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { SidebarNav } from "./sidebar-nav";

import type { Role } from "@/features/auth/types/auth.types";

interface AppSidebarProps {
  collapsed: boolean;
  role: Role;
}

export function AppSidebar({ collapsed, role }: AppSidebarProps) {
  const t = useTranslations("Sidebar");

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-dvh shrink-0 flex-col",
        "border-e border-sidebar-border",
        "bg-sidebar text-sidebar-foreground",
        "motion-safe:transition-[width] motion-safe:duration-300",
        collapsed ? "w-16" : "w-16 lg:w-64",
      )}
    >
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-3">
        <Link
          href="/dashboard"
          className={cn(
            "flex w-full items-center gap-3 rounded-md",
            "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
            "focus-visible:outline-none",
            collapsed ? "justify-center" : "justify-center lg:justify-start",
          )}
        >
          <div
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-xl font-bold text-sidebar-primary-foreground"
          >
            f.
          </div>

          <span
            className={cn(
              "text-2xl font-semibold tracking-tight text-sidebar-accent-foreground",
              collapsed ? "sr-only" : "sr-only lg:not-sr-only lg:block",
            )}
          >
            finora.
          </span>

          <span className="sr-only">{t("brandLabel")}</span>
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav collapsed={collapsed} role={role} />
      </div>

      {!collapsed && (
        <footer className="hidden shrink-0 border-t border-sidebar-border px-6 py-4 lg:block">
          <p className="text-xs text-sidebar-foreground/60">{t("workspace")}</p>

          <p className="mt-1 text-[10px] text-sidebar-foreground/75">
            {t("version", { version: "0.1.0" })}
          </p>
        </footer>
      )}
    </aside>
  );
}
