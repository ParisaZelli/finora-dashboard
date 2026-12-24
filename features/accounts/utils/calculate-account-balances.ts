import type { Account, AccountWithBalance } from "../types/account.types";

import type { Transaction } from "@/features/transactions/types/transaction.types";

export type AccountBalanceTransaction = Pick<
  Transaction,
  "accountId" | "type" | "status" | "amount"
>;

export function calculateAccountBalances(
  accounts: readonly Account[],
  transactions: readonly AccountBalanceTransaction[],
): AccountWithBalance[] {
  const accountMap = new Map<
    string,
    {
      account: Account;
      balance: bigint;
    }
  >(
    accounts.map((account) => [
      account.id,
      {
        account,
        balance: BigInt(account.openingBalanceMinor),
      },
    ]),
  );

  if (accountMap.size !== accounts.length) {
    throw new Error("Duplicate account IDs detected.");
  }

  for (const transaction of transactions) {
    if (transaction.status !== "completed") {
      continue;
    }

    const entry = accountMap.get(transaction.accountId);

    if (!entry) {
      throw new Error("Transaction references an unknown account.");
    }

    if (entry.account.currency !== transaction.amount.currency) {
      throw new Error("Transaction and account currencies do not match.");
    }

    const amount = BigInt(transaction.amount.amountMinor);

    if (transaction.type === "income") {
      entry.balance += amount;
    } else {
      entry.balance -= amount;
    }
  }

  return Array.from(accountMap.values(), ({ account, balance }) => ({
    ...account,
    balanceMinor: balance.toString(),
  }));
}
