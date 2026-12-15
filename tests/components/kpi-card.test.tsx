// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { afterEach, describe, expect, it } from "vitest";

import { Wallet } from "lucide-react";

import { TooltipProvider } from "@/components/ui/tooltip";

import { KpiCard } from "@/features/dashboard/components/kpi-card";

afterEach(cleanup);

function renderKpiCard(value = "$100,673.75") {
  return render(
    <TooltipProvider>
      <KpiCard
        title="Total Balance"
        value={value}
        description="As of Dec 10, 2026"
        icon={Wallet}
        tone="primary"
        tooltip="Opening balance plus completed net cash flow."
        tooltipLabel="About Total Balance"
        testId="dashboard-balance"
      />
    </TooltipProvider>,
  );
}

describe("KpiCard", () => {
  it("renders the metric title", () => {
    renderKpiCard();

    expect(
      screen.getByRole("heading", {
        name: "Total Balance",
      }),
    ).toBeInTheDocument();
  });

  it("renders the formatted financial value", () => {
    renderKpiCard();

    expect(screen.getByTestId("dashboard-balance")).toHaveTextContent("$100,673.75");
  });

  it("renders the metric description", () => {
    renderKpiCard();

    expect(screen.getByText("As of Dec 10, 2026")).toBeInTheDocument();
  });

  it("provides an accessible information trigger", () => {
    renderKpiCard();

    expect(
      screen.getByRole("button", {
        name: "About Total Balance",
      }),
    ).toBeInTheDocument();
  });

  it("preserves negative financial values", () => {
    renderKpiCard("-$250.75");

    expect(screen.getByTestId("dashboard-balance")).toHaveTextContent("-$250.75");
  });
});
