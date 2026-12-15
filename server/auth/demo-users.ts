import "server-only";

import { ROLES, type AuthUser } from "@/features/auth/types/auth.types";

const demoUsers: readonly AuthUser[] = [
  {
    id: "demo-admin",
    name: "Parisa Zelli",
    email: "admin@finora.example",
    role: ROLES.ADMIN,
  },
  {
    id: "demo-operator",
    name: "Parniya Zelli",
    email: "operator@finora.example",
    role: ROLES.OPERATOR,
  },
  {
    id: "demo-viewer",
    name: "Company",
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
