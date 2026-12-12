import { Suspense, type ReactNode } from "react";

import { WorkspaceShell } from "@/components/layout/workspace-shell";

import { requirePageUser } from "@/lib/auth/guards";

import { Skeleton } from "@/components/ui/skeleton";

interface WorkspaceLayoutProps {
  children: ReactNode;
}

async function AuthenticatedWorkspace({ children }: WorkspaceLayoutProps) {
  const user = await requirePageUser();

  return (
    <WorkspaceShell
      user={{
        name: user.name,
        role: user.role,
      }}
    >
      {children}
    </WorkspaceShell>
  );
}

export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center">
          <Skeleton className="h-16 w-64" />
        </main>
      }
    >
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}
