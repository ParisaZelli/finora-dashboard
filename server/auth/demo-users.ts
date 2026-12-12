import "server-only";

import { ROLES, type AuthUser } from "@/features/auth/types/auth.types";

const demoUsers: readonly AuthUser[] = [
  {
    id: "demo-admin",
    name: "Alex Morgan",
    email: "admin@finora.example",
    role: ROLES.ADMIN,
  },
  {
    id: "demo-operator",
    name: "Emma Wilson",
    email: "operator@finora.example",
    role: ROLES.OPERATOR,
  },
  {
    id: "demo-viewer",
    name: "James Miller",
    email: "viewer@finora.example",
    role: ROLES.VIEWER,
  },
];

export function findDemoUserById(id: string): AuthUser | null {
  return demoUsers.find((user) => user.id === id) ?? null;
}

export function findDemoUserByEmail(email: string): AuthUser | null {
  return demoUsers.find((user) => user.email === email) ?? null;
}
