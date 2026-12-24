import "server-only";

import { ACCOUNT_SEED } from "@/server/data/account-seed";

import { getAllTransactions } from "./transaction.repository";

import { calculateAccountBalances } from "@/features/accounts/utils/calculate-account-balances";

import type {
  Account,
  AccountQuery,
  AccountListResponse,
  AccountWithBalance,
} from "@/features/accounts/types/account.types";

export function getAllAccounts(): readonly Account[] {
  return ACCOUNT_SEED;
}

export function getAccountsWithBalances(): AccountWithBalance[] {
  return calculateAccountBalances(getAllAccounts(), getAllTransactions());
}

export function getAccountById(id: string): AccountWithBalance | null {
  return getAccountsWithBalances().find((account) => account.id === id) ?? null;
}

export function getAccountList(query: AccountQuery): AccountListResponse {
  const search = query.search.toLowerCase();

  const filtered = getAccountsWithBalances()
    .filter((account) => {
      if (query.status !== "all" && account.status !== query.status) {
        return false;
      }

      if (query.type !== "all" && account.type !== query.type) {
        return false;
      }

      if (search) {
        return (
          account.name.toLowerCase().includes(search) || account.id.toLowerCase().includes(search)
        );
      }

      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id, "en"));

  const totalItems = filtered.length;

  const start = (query.page - 1) * query.pageSize;

  const data = filtered.slice(start, start + query.pageSize);

  return {
    data,
    meta: {
      page: query.page,
      pageSize: query.pageSize,

      totalItems,

      totalPages: Math.max(1, Math.ceil(totalItems / query.pageSize)),
    },
  };
}
