"use client";

import type { PaginationState } from "@tanstack/react-table";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface DataTablePaginationProps {
  pagination: PaginationState;
  totalRows: number;
  disabled?: boolean;
  onPaginationChange: (pagination: PaginationState) => void;
}

const PAGE_SIZES = [10, 20, 50, 100];

export function DataTablePagination({
  pagination,
  totalRows,
  disabled = false,
  onPaginationChange,
}: DataTablePaginationProps) {
  const t = useTranslations("DataTable");
  const format = useFormatter();

  const { pageIndex, pageSize } = pagination;

  const pageCount = Math.ceil(totalRows / pageSize);

  const pageSizeOptions = Array.from(new Set([...PAGE_SIZES, pageSize])).sort((a, b) => a - b);

  const canPreviousPage = pageIndex > 0;
  const canNextPage = pageIndex + 1 < pageCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">{t("totalRows", { count: totalRows })}</p>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          {t("rowsPerPage")}

          <select
            value={pageSize}
            disabled={disabled}
            onChange={(event) =>
              onPaginationChange({
                pageIndex: 0,
                pageSize: Number(event.target.value),
              })
            }
            className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {format.number(size)}
              </option>
            ))}
          </select>
        </label>

        <span className="text-sm whitespace-nowrap">
          {t("page", {
            page: pageCount === 0 ? 0 : pageIndex + 1,
            totalPages: pageCount,
          })}
        </span>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || !canPreviousPage}
            onClick={() =>
              onPaginationChange({
                pageIndex: pageIndex - 1,
                pageSize,
              })
            }
          >
            {t("previous")}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={disabled || !canNextPage}
            onClick={() =>
              onPaginationChange({
                pageIndex: pageIndex + 1,
                pageSize,
              })
            }
          >
            {t("next")}
          </Button>
        </div>
      </div>
    </div>
  );
}
