"use client";

import Link from "next/link";

import { PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

import { AppBreadcrumb } from "./app-breadcrumb";

interface AppHeaderProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
}

export function AppHeader({ collapsed, onToggleSidebar }: AppHeaderProps) {
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-card px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label="Compact sidebar"
          aria-pressed={collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden shrink-0 lg:inline-flex"
        >
          <SidebarIcon className="size-5 rtl:rotate-180" aria-hidden="true" />
        </Button>

        <div aria-hidden="true" className="hidden h-6 w-px bg-border lg:block" />

        <AppBreadcrumb />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <ThemeSwitcher />

        <Link
          href="/profile"
          aria-label="User profile"
          title="Profile"
          className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <UserRound className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
