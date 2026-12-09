"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";

import { navigationGroups } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  collapsed: boolean;
}

export function SidebarNav({ collapsed }: SidebarNavProps) {
  const segments = useSelectedLayoutSegments();

  const activeSegment = segments[0];

  return (
    <nav aria-label="Main navigation" className="space-y-6 px-3 py-5">
      {navigationGroups.map((group) => (
        <div key={group.title} className="space-y-2">
          <p
            className={cn(
              "px-3 text-[10px] font-semibold tracking-widest uppercase",
              "text-sidebar-foreground/60",
              collapsed ? "sr-only" : "sr-only lg:not-sr-only",
            )}
          >
            {group.title}
          </p>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSegment === item.segment;

              const isCurrentPage = isActive && segments.length === 1;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-label={item.title}
                    aria-current={isCurrentPage ? "page" : undefined}
                    title={item.title}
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

                    {!collapsed && <span className="hidden truncate lg:inline">{item.title}</span>}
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
