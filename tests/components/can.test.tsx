// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { afterEach, describe, expect, it } from "vitest";

import { Can } from "@/components/shared/can";

import { ROLES } from "@/features/auth/types/auth.types";

import { PERMISSIONS } from "@/lib/auth/permissions";

afterEach(cleanup);

describe("Can component", () => {
  it("renders children when permission is granted", () => {
    render(
      <Can role={ROLES.ADMIN} permission={PERMISSIONS.TRANSACTION_CREATE}>
        <button>New Transaction</button>
      </Can>,
    );

    expect(
      screen.getByRole("button", {
        name: "New Transaction",
      }),
    ).toBeInTheDocument();
  });

  it("hides children when permission is denied", () => {
    render(
      <Can role={ROLES.VIEWER} permission={PERMISSIONS.TRANSACTION_CREATE}>
        <button>New Transaction</button>
      </Can>,
    );

    expect(
      screen.queryByRole("button", {
        name: "New Transaction",
      }),
    ).not.toBeInTheDocument();
  });

  it("renders a fallback when permission is denied", () => {
    render(
      <Can
        role={ROLES.VIEWER}
        permission={PERMISSIONS.REPORT_EXPORT}
        fallback={<p>Access denied</p>}
      >
        <button>Export</button>
      </Can>,
    );

    expect(screen.getByText("Access denied")).toBeInTheDocument();
  });
});
