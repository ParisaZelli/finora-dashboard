"use client";

import { useState, type ReactNode } from "react";

import type { AuthUser } from "@/features/auth/types/auth.types";

import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

interface WorkspaceShellProps {
  children: ReactNode;
  user: Pick<AuthUser, "name" | "role">;
}

export function WorkspaceShell({ children, user }: WorkspaceShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    setCollapsed((previous) => !previous);
  };

  return (
    <div className="flex min-h-dvh bg-background">
      <AppSidebar collapsed={collapsed} role={user.role} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader collapsed={collapsed} onToggleSidebar={handleToggleSidebar} user={user} />

        <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
