// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { afterEach, describe, expect, it, vi } from "vitest";

import { PageHeader } from "@/components/shared/page-header";

afterEach(cleanup);

describe("PageHeader", () => {
  it("renders the page title", () => {
    render(<PageHeader title="Transactions" />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Transactions",
      }),
    ).toBeInTheDocument();
  });

  it("renders an optional description", () => {
    render(<PageHeader title="Transactions" description="Manage financial transactions." />);

    expect(screen.getByText("Manage financial transactions.")).toBeInTheDocument();
  });

  it("renders interactive actions", async () => {
    const user = userEvent.setup();

    const onCreate = vi.fn();

    render(
      <PageHeader
        title="Transactions"
        actions={<button onClick={onCreate}>New Transaction</button>}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "New Transaction",
      }),
    );

    expect(onCreate).toHaveBeenCalledTimes(1);
  });
});
