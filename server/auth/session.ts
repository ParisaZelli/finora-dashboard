import "server-only";

import { cache } from "react";
import { connection } from "next/server";

import { auth } from "@/auth";

import { findDemoUserByEmail } from "./demo-users";

import type { AuthUser } from "@/features/auth/types/auth.types";

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  // Defer authentication to request time.
  await connection();

  if (process.env.FINORA_DEMO_AUTH !== "true") {
    return null;
  }

  const session = await auth();

  const email = session?.user?.email;

  if (!email) {
    return null;
  }

  return findDemoUserByEmail(email);
});
