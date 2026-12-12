"use client";

import { useTranslations } from "next-intl";
import { useSelectedLayoutSegments } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { navigationGroups } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { Role } from "@/features/auth/types/auth.types";

import { hasPermission } from "@/lib/auth/permissions";

interface SidebarNavProps {
  collapsed: boolean;
  role: Role;
}

export function SidebarNav({ collapsed, role }: SidebarNavProps) {
  const t = useTranslations("Navigation");
  const tSidebar = useTranslations("Sidebar");

  const segments = useSelectedLayoutSegments();
  const activeSegment = segments[0];

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,

      items: group.items.filter((item) => hasPermission(role, item.permission)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <nav aria-label={tSidebar("navigationLabel")} className="space-y-6 px-3 py-5">
      {visibleGroups.map((group) => (
        <div key={group.titleKey} className="space-y-2">
          <p
            className={cn(
              "px-3 text-xs font-semibold",
              "text-sidebar-foreground/60",
              "ltr:uppercase ltr:tracking-widest",
              collapsed ? "sr-only" : "sr-only lg:not-sr-only",
            )}
          >
            {t(group.titleKey)}
          </p>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const title = t(item.titleKey);

              const isActive = activeSegment === item.segment;

              const isCurrentPage = isActive && segments.length === 1;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-label={title}
                    title={title}
                    aria-current={isCurrentPage ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3",
                      "text-sm font-medium transition-colors",
                      "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      "focus-visible:outline-none",

                      collapsed ? "justify-center" : "justify-center lg:justify-start",

                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />

                    {!collapsed && <span className="hidden truncate lg:inline">{title}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
