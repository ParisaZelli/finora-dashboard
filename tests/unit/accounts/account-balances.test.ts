import { describe, expect, it } from "vitest";

import {
  calculateAccountBalances,
  type AccountBalanceTransaction,
} from "@/features/accounts/utils/calculate-account-balances";

import type { Account } from "@/features/accounts/types/account.types";

const account: Account = {
  id: "ACC-1",
  name: "Test Account",
  type: "checking",
  status: "active",
  currency: "USD",
  openingBalanceMinor: "100000",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function makeTransaction(
  status: AccountBalanceTransaction["status"],
  type: AccountBalanceTransaction["type"] = "income",
  amountMinor = "15000",
): AccountBalanceTransaction {
  return {
    accountId: "ACC-1",
    type,
    status,
    amount: {
      amountMinor,
      currency: "USD",
    },
  };
}

describe("calculateAccountBalances", () => {
  it("preserves the opening balance without transactions", () => {
    const result = calculateAccountBalances([account], []);

    expect(result[0]?.balanceMinor).toBe("100000");
  });

  it("adds completed income", () => {
    const result = calculateAccountBalances([account], [makeTransaction("completed", "income")]);

    expect(result[0]?.balanceMinor).toBe("115000");
  });

  it("subtracts completed expenses", () => {
    const result = calculateAccountBalances([account], [makeTransaction("completed", "expense")]);

    expect(result[0]?.balanceMinor).toBe("85000");
  });

  it.each(["pending", "failed", "reversed"] as const)(
    "excludes %s transactions from the balance",
    (status) => {
      const result = calculateAccountBalances([account], [makeTransaction(status)]);

      expect(result[0]?.balanceMinor).toBe("100000");
    },
  );

  it("supports negative account balances", () => {
    const result = calculateAccountBalances(
      [account],
      [makeTransaction("completed", "expense", "120000")],
    );

    expect(result[0]?.balanceMinor).toBe("-20000");
  });

  it("preserves exact values beyond safe integer range", () => {
    const result = calculateAccountBalances(
      [
        {
          ...account,
          openingBalanceMinor: "9007199254740993",
        },
      ],
      [makeTransaction("completed", "income", "1")],
    );

    expect(result[0]?.balanceMinor).toBe("9007199254740994");
  });

  it("rejects unknown account references", () => {
    expect(() =>
      calculateAccountBalances(
        [account],
        [
          {
            ...makeTransaction("completed"),
            accountId: "ACC-999",
          },
        ],
      ),
    ).toThrow("Transaction references an unknown account.");
  });

  it("rejects duplicate account IDs", () => {
    expect(() => calculateAccountBalances([account, { ...account }], [])).toThrow(
      "Duplicate account IDs detected.",
    );
  });

  it("calculates account balances independently", () => {
    const secondAccount: Account = {
      ...account,
      id: "ACC-2",
      openingBalanceMinor: "200000",
    };

    const result = calculateAccountBalances(
      [account, secondAccount],
      [
        makeTransaction("completed"),
        {
          ...makeTransaction("completed", "expense"),
          accountId: "ACC-2",
        },
      ],
    );

    expect(result).toMatchObject([
      {
        id: "ACC-1",
        balanceMinor: "115000",
      },
      {
        id: "ACC-2",
        balanceMinor: "185000",
      },
    ]);
  });
});
