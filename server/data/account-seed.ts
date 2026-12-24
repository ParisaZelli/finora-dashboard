import "server-only";

import { accountSchema } from "@/features/accounts/schemas/account.schema";

import type { Account } from "@/features/accounts/types/account.types";

const SEED_DATE = "2026-01-01T00:00:00.000Z";

export const ACCOUNT_SEED: readonly Account[] = accountSchema.array().parse([
  {
    id: "ACC-1",
    name: "Operating Account",
    type: "checking",
    status: "active",
    currency: "USD",
    openingBalanceMinor: "4000000",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "ACC-2",
    name: "Financial Reserve",
    type: "savings",
    status: "active",
    currency: "USD",
    openingBalanceMinor: "2500000",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "ACC-3",
    name: "Payroll Account",
    type: "checking",
    status: "active",
    currency: "USD",
    openingBalanceMinor: "1500000",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "ACC-4",
    name: "Merchant Settlement",
    type: "settlement",
    status: "active",
    currency: "USD",
    openingBalanceMinor: "1200000",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "ACC-5",
    name: "Cash Account",
    type: "cash",
    status: "active",
    currency: "USD",
    openingBalanceMinor: "800000",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
]);
