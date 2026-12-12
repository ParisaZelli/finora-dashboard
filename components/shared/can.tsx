import type { ReactNode } from "react";

import type { Role } from "@/features/auth/types/auth.types";

import { hasPermission, type Permission } from "@/lib/auth/permissions";

interface CanProps {
  role: Role;
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ role, permission, children, fallback = null }: CanProps) {
  if (!hasPermission(role, permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
