import type { DashboardResponse } from "../types/dashboard.types";

import { CashFlowChart } from "./cash-flow-chart";

import { ExpenseBreakdownChart } from "./expense-breakdown-chart";

interface DashboardChartsProps {
  data: Pick<DashboardResponse, "cashFlow" | "expenseBreakdown">;
}

export function DashboardCharts({ data }: DashboardChartsProps) {
  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-3">
      <div className="min-w-0 xl:col-span-2">
        <CashFlowChart points={data.cashFlow} />
      </div>

      <ExpenseBreakdownChart items={data.expenseBreakdown} />
    </div>
  );
}
