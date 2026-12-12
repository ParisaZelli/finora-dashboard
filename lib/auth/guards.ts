import "server-only";

import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/server/auth/session";

import { hasPermission, type Permission } from "./permissions";

export async function requirePageUser(permission?: Permission) {
  const user = await getCurrentUser();

  if (!user) {
    const locale = await getLocale();

    redirect(`/${locale}/login`);
  }

  if (permission && !hasPermission(user.role, permission)) {
    const locale = await getLocale();

    redirect(`/${locale}/403`);
  }

  return user;
}

export async function apiPermissionError(permission: Permission): Promise<Response | null> {
  const user = await getCurrentUser();

  const headers = {
    "Cache-Control": "private, no-store",
  };

  if (!user) {
    return Response.json(
      {
        code: "UNAUTHORIZED",
        message: "Authentication is required.",
      },
      {
        status: 401,
        headers,
      },
    );
  }

  if (!hasPermission(user.role, permission)) {
    return Response.json(
      {
        code: "FORBIDDEN",
        message: "Access denied.",
      },
      {
        status: 403,
        headers,
      },
    );
  }

  return null;
}
