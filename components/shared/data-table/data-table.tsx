"use client";

import { useMemo, useState } from "react";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type VisibilityState,
  type SortingState,
} from "@tanstack/react-table";

import { useTranslations } from "next-intl";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReactNode } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { DataTablePagination } from "./data-table-pagination";
import { DataTableColumnVisibility } from "./data-table-column-visibility";

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  tableLabel: string;
  renderToolbarActions?: (selectedRows: TData[]) => ReactNode;

  getRowId: (row: TData) => string;

  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
  totalRows: number;

  columnLabels?: Record<string, string>;
  initialColumnVisibility?: VisibilityState;

  enableRowSelection?: boolean;

  isLoading?: boolean;
  isFetching?: boolean;

  error?: string;
  onRetry?: () => void;

  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;

  selectionScope?: string;
}

export function DataTable<TData>({
  columns,
  data,
  tableLabel,
  getRowId,
  pagination,
  onPaginationChange,
  totalRows,
  columnLabels,
  initialColumnVisibility = {},
  enableRowSelection = false,
  isLoading = false,
  isFetching = false,
  error,
  onRetry,
  renderToolbarActions,
  sorting = [],
  onSortingChange,
  selectionScope = "",
}: DataTableProps<TData>) {
  "use no memo";

  const t = useTranslations("DataTable");

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const [previousScope, setPreviousScope] = useState(selectionScope);

  if (previousScope !== selectionScope) {
    setPreviousScope(selectionScope);
    setRowSelection({});
  }

  const [columnVisibility, setColumnVisibility] =
    useState<VisibilityState>(initialColumnVisibility);

  const isSelectionDisabled = isLoading || isFetching || Boolean(error);

  const tableColumns = useMemo<ColumnDef<TData>[]>(() => {
    if (!enableRowSelection) {
      return columns;
    }

    return [
      {
        id: "select",

        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            disabled={
              table.options.enableRowSelection === false || table.getRowModel().rows.length === 0
            }
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
            aria-label={t("selectPage")}
          />
        ),

        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
            aria-label={t("selectRow", { id: row.id })}
          />
        ),

        enableHiding: false,
        enableSorting: false,
      },
      ...columns,
    ];
  }, [columns, enableRowSelection, t]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 uses mutable state; this component opts out of React Compiler.
  const table = useReactTable({
    data,
    columns: tableColumns,

    getRowId,
    getCoreRowModel: getCoreRowModel(),

    manualPagination: true,
    rowCount: totalRows,

    manualSorting: true,
    enableSorting: Boolean(onSortingChange),
    enableMultiSort: false,
    enableSortingRemoval: false,

    onSortingChange,

    enableRowSelection: enableRowSelection && !isSelectionDisabled,

    state: {
      pagination,
      rowSelection,
      columnVisibility,
      sorting,
    },

    onPaginationChange: (updater) => {
      setRowSelection({});
      onPaginationChange(updater);
    },

    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const visibleColumnCount = table.getVisibleLeafColumns().length;

  const selectedCount = table.getSelectedRowModel().rows.length;

  const selectedRows = isSelectionDisabled
    ? []
    : table.getSelectedRowModel().rows.map((row) => row.original);

  const visibilityColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide())
    .map((column) => ({
      id: column.id,

      label:
        columnLabels?.[column.id] ??
        (typeof column.columnDef.header === "string" ? column.columnDef.header : column.id),

      visible: column.getIsVisible(),

      onVisibilityChange: (visible: boolean) => column.toggleVisibility(visible),
    }));

  return (
    <div className="min-w-0 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status">
          {isFetching
            ? t("updating")
            : enableRowSelection
              ? t("selectedRows", { count: selectedCount })
              : t("totalRows", { count: totalRows })}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {renderToolbarActions?.(selectedRows)}

          <DataTableColumnVisibility columns={visibilityColumns} />
        </div>
      </div>

      {/* Table */}
      <div
        className="overflow-hidden rounded-xl border bg-card"
        aria-busy={isLoading || isFetching}
      >
        <Table>
          <caption className="sr-only">{tableLabel}</caption>

          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sortDirection = header.column.getIsSorted();

                  const canSort = header.column.getCanSort();

                  const content = header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext());

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      scope="col"
                      className="h-12 text-start"
                      aria-sort={
                        sortDirection === "asc"
                          ? "ascending"
                          : sortDirection === "desc"
                            ? "descending"
                            : undefined
                      }
                    >
                      {!header.isPlaceholder && canSort ? (
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 rounded-sm font-medium focus-visible:outline-2 focus-visible:outline-ring"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span className="flex-1 text-start">{content}</span>

                          {sortDirection === "asc" ? (
                            <ArrowUp className="size-4 shrink-0 text-primary" aria-hidden="true" />
                          ) : sortDirection === "desc" ? (
                            <ArrowDown
                              className="size-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronsUpDown
                              className="size-4 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      ) : (
                        content
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({
                length: Math.min(pagination.pageSize, 5),
              }).map((_, index) => (
                <TableRow key={`skeleton-${index}`} aria-hidden="true">
                  {table.getVisibleLeafColumns().map((column) => (
                    <TableCell key={column.id} className="h-14">
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={visibleColumnCount} className="h-48 text-center">
                  <div role="alert" className="flex flex-col items-center gap-3">
                    <p className="text-sm text-destructive">{error}</p>

                    {onRetry && (
                      <Button variant="outline" size="sm" disabled={isFetching} onClick={onRetry}>
                        {t("retry")}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="h-14">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={visibleColumnCount}
                  className="h-48 text-center text-muted-foreground"
                >
                  {t("noResults")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        pagination={pagination}
        totalRows={totalRows}
        disabled={isLoading || isFetching}
        onPaginationChange={(value) => table.setPagination(value)}
      />
    </div>
  );
}
