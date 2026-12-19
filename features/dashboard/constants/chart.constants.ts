export const CASH_FLOW_COLORS = {
  income: "var(--chart-1)",
  expenses: "var(--chart-2)",
} as const;

export const EXPENSE_CATEGORY_CONFIG = {
  "CAT-1": {
    labelKey: "operations",
    color: "var(--chart-1)",
  },

  "CAT-2": {
    labelKey: "payroll",
    color: "var(--chart-2)",
  },

  "CAT-3": {
    labelKey: "services",
    color: "var(--chart-3)",
  },

  "CAT-4": {
    labelKey: "other",
    color: "var(--chart-4)",
  },
} as const;

export const FALLBACK_CATEGORY = {
  labelKey: "unknown",
  color: "var(--chart-5)",
} as const;

export function getExpenseCategoryConfig(categoryId: string) {
  if (Object.prototype.hasOwnProperty.call(EXPENSE_CATEGORY_CONFIG, categoryId)) {
    return EXPENSE_CATEGORY_CONFIG[categoryId as keyof typeof EXPENSE_CATEGORY_CONFIG];
  }

  return FALLBACK_CATEGORY;
}
