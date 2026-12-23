"use client";

import { useState } from "react";

import { Download, Upload, Loader2 } from "lucide-react";

import { useTranslations } from "next-intl";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { downloadBlob, exportTransactionsCsv } from "../services/transaction-csv.api";

import type { TransactionExportInput } from "../schemas/transaction-csv.schema";

import type { TransactionQuery } from "../types/transaction.types";

import type { TransactionFilterOptions } from "./transaction-filters";

import { TransactionImportDialog } from "./transaction-import-dialog";

interface TransactionCsvActionsProps {
  query: TransactionQuery;

  selectedIds: string[];

  options: TransactionFilterOptions;

  canExport: boolean;
  canImport: boolean;

  disabled?: boolean;
}

export function TransactionCsvActions({
  query,
  selectedIds,
  options,
  canExport,
  canImport,
  disabled = false,
}: TransactionCsvActionsProps) {
  const t = useTranslations("TransactionCsv");

  const [exporting, setExporting] = useState(false);

  const [importOpen, setImportOpen] = useState(false);

  async function handleExport(payload: TransactionExportInput) {
    if (disabled || exporting) {
      return;
    }

    setExporting(true);

    try {
      const blob = await exportTransactionsCsv(payload);

      const date = new Date().toISOString().slice(0, 10);

      downloadBlob(blob, `finora-transactions-${date}.csv`);

      toast.success(t("exportSuccess"));
    } catch {
      toast.error(t("exportError"));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canImport && (
        <Button
          variant="outline"
          size="sm"
          disabled={importOpen}
          onClick={() => setImportOpen(true)}
        >
          <Upload className="size-4" aria-hidden="true" />

          {t("import")}
        </Button>
      )}

      {canExport && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={disabled || exporting}>
              {exporting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}

              {t("export")}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                void handleExport({
                  mode: "filtered",
                  query,
                });
              }}
            >
              {t("exportFiltered")}
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={selectedIds.length === 0}
              onSelect={() => {
                void handleExport({
                  mode: "selected",
                  ids: selectedIds,
                });
              }}
            >
              {t("exportSelected", {
                count: selectedIds.length,
              })}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {importOpen && canImport && (
        <TransactionImportDialog
          options={options}
          onClose={() => {
            setImportOpen(false);
          }}
        />
      )}
    </div>
  );
}
