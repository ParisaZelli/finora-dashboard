// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import type { ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";

import { afterEach, describe, expect, it, vi } from "vitest";

import { NextIntlClientProvider } from "next-intl";

import messages from "@/messages/en.json";

import { TransactionStatusBadge } from "@/features/transactions/components/transaction-status-badge";

import { TransactionAmount } from "@/features/transactions/components/transaction-amount";

import { RecentTransactionsTable } from "@/features/dashboard/components/recent-transactions-table";

import type { RecentTransaction } from "@/features/dashboard/types/dashboard.types";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));

afterEach(cleanup);

function renderLocalized(component: ReactNode) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      {component}
    </NextIntlClientProvider>,
  );
}

describe("TransactionStatusBadge", () => {
  it.each([
    ["completed", "Completed"],
    ["pending", "Pending"],
    ["failed", "Failed"],
    ["reversed", "Reversed"],
  ] as const)("renders the %s status", (status, label) => {
    renderLocalized(<TransactionStatusBadge status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe("TransactionAmount", () => {
  it("displays income as a positive amount", () => {
    renderLocalized(<TransactionAmount amountMinor="125075" type="income" status="completed" />);

    expect(screen.getByText("+$1,250.75")).toBeInTheDocument();
  });

  it("displays expenses as a negative amount", () => {
    renderLocalized(<TransactionAmount amountMinor="85000" type="expense" status="completed" />);

    expect(screen.getByText("-$850.00")).toBeInTheDocument();
  });

  it("displays zero without a sign", () => {
    renderLocalized(<TransactionAmount amountMinor="0" type="expense" status="completed" />);

    expect(screen.getByText("$0.00")).toBeInTheDocument();
  });

  it("does not style pending income as completed income", () => {
    renderLocalized(<TransactionAmount amountMinor="125075" type="income" status="pending" />);

    const amount = screen.getByText("+$1,250.75");

    expect(amount).toHaveClass("text-muted-foreground");

    expect(amount).not.toHaveClass("text-success-foreground");
  });
});

describe("RecentTransactionsTable", () => {
  const transaction: RecentTransaction = {
    id: "TXN-1001",
    referenceNumber: "REF-10001",
    type: "income",
    status: "completed",

    amount: {
      amountMinor: "1375",
      currency: "USD",
    },

    description: "Client payment",
    occurredAt: "2026-12-10T00:00:00.000Z",
  };

  it("renders a recent transaction", () => {
    renderLocalized(<RecentTransactionsTable transactions={[transaction]} />);

    expect(screen.getByRole("table")).toBeInTheDocument();

    expect(screen.getByText("REF-10001")).toBeInTheDocument();

    expect(screen.getByText("+$13.75")).toBeInTheDocument();

    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("renders the empty state when there are no transactions", () => {
    renderLocalized(<RecentTransactionsTable transactions={[]} />);

    expect(screen.getByText("No recent transactions")).toBeInTheDocument();

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
