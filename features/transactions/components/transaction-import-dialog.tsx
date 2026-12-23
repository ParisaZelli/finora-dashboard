"use client";

import { useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useTranslations } from "next-intl";

import { Download, FileSpreadsheet, Loader2 } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { downloadBlob, importTransactionsCsv } from "../services/transaction-csv.api";

import { MAX_IMPORT_BYTES, type CsvIssue } from "../schemas/transaction-csv.schema";

import {
  buildImportTemplate,
  parseTransactionCsv,
  type CsvPreview,
} from "../utils/transaction-csv";

import { minorToUsdInput } from "../utils/transaction-money";

import { transactionKeys } from "../hooks/use-transactions";

import type { TransactionFilterOptions } from "./transaction-filters";

interface TransactionImportDialogProps {
  options: TransactionFilterOptions;
  onClose: () => void;
}

interface SelectedCsv {
  name: string;
  text: string;
  preview: CsvPreview;
}

export function TransactionImportDialog({ options, onClose }: TransactionImportDialogProps) {
  const t = useTranslations("TransactionCsv");

  const queryClient = useQueryClient();

  const [file, setFile] = useState<SelectedCsv | null>(null);

  const [reading, setReading] = useState(false);

  const [fileError, setFileError] = useState<string | null>(null);

  const [serverIssues, setServerIssues] = useState<CsvIssue[]>([]);

  const mutation = useMutation({
    mutationFn: importTransactionsCsv,

    retry: false,

    onSuccess: async (result) => {
      if (!result.ok) {
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: transactionKeys.all,
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);
    },
  });

  const busy = reading || mutation.isPending;

  const issues = serverIssues.length > 0 ? serverIssues : (file?.preview.issues ?? []);

  const canImport = Boolean(
    file && file.preview.records.length > 0 && issues.length === 0 && !busy,
  );

  function downloadTemplate() {
    const csv = buildImportTemplate();

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    downloadBlob(blob, "finora-import-template.csv");
  }

  async function handleFile(selected: File | undefined) {
    setFile(null);
    setFileError(null);
    setServerIssues([]);

    if (!selected) {
      return;
    }

    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setFileError(t("invalidFileType"));
      return;
    }

    if (selected.size > MAX_IMPORT_BYTES) {
      setFileError(t("tooLarge"));
      return;
    }

    setReading(true);

    try {
      const buffer = await selected.arrayBuffer();

      const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);

      const preview = parseTransactionCsv(text, options);

      setFile({
        name: selected.name,
        text,
        preview,
      });
    } catch {
      setFileError(t("invalidEncoding"));
    } finally {
      setReading(false);
    }
  }

  async function handleImport() {
    if (!file || !canImport) {
      return;
    }

    try {
      const result = await mutation.mutateAsync(file.text);

      if (!result.ok) {
        setServerIssues(result.issues);
        return;
      }

      toast.success(
        result.alreadyImported
          ? t("alreadyImported", {
              count: result.imported,
            })
          : t("importSuccess", {
              count: result.imported,
            }),
      );

      onClose();
    } catch {
      toast.error(t("importError"));
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
        onEscapeKeyDown={(event) => {
          if (busy) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (busy) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("importTitle")}</DialogTitle>

          <DialogDescription>{t("importDescription")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="size-8 text-primary" aria-hidden="true" />

              <div>
                <p className="text-sm font-medium">{t("template")}</p>

                <p className="text-xs text-muted-foreground">{t("templateDescription")}</p>
              </div>
            </div>

            <Button variant="outline" size="sm" disabled={busy} onClick={downloadTemplate}>
              <Download className="size-4" aria-hidden="true" />

              {t("downloadTemplate")}
            </Button>
          </div>

          <div className="space-y-2">
            <label htmlFor="transaction-csv-file" className="text-sm font-medium">
              {t("chooseFile")}
            </label>

            <Input
              id="transaction-csv-file"
              type="file"
              accept=".csv,text/csv"
              disabled={busy}
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
              }}
            />

            <p className="text-xs text-muted-foreground">{t("fileLimits")}</p>
          </div>

          {reading && (
            <p role="status" className="text-sm text-muted-foreground">
              {t("validating")}
            </p>
          )}

          {fileError && (
            <p role="alert" className="text-sm text-destructive">
              {fileError}
            </p>
          )}

          {file && (
            <div className="space-y-3">
              <p className="text-sm font-medium break-all">{file.name}</p>

              <p className="text-sm text-muted-foreground">
                {t("previewSummary", {
                  total: file.preview.totalRows,

                  valid: file.preview.records.length,
                })}
              </p>

              {file.preview.records.length > 0 && (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-start text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        {["row", "account", "type", "amount", "description"].map((key) => (
                          <th key={key} scope="col" className="p-3 text-start font-medium">
                            {t(key as "row" | "account" | "type" | "amount" | "description")}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {file.preview.records.slice(0, 10).map(({ row, payload }) => (
                        <tr key={row} className="border-t">
                          <td className="p-3">{row}</td>

                          <td className="p-3">{payload.accountId}</td>

                          <td className="p-3">{t(payload.type)}</td>

                          <td className="p-3 whitespace-nowrap">
                            {minorToUsdInput(payload.amount.amountMinor)}
                          </td>

                          <td className="max-w-60 p-3 break-words">{payload.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {file.preview.records.length > 10 && (
                <p className="text-xs text-muted-foreground">{t("previewLimited")}</p>
              )}
            </div>
          )}

          {issues.length > 0 && (
            <div
              role="alert"
              className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
            >
              <p className="text-sm font-medium text-destructive">
                {t("validationErrors", {
                  count: issues.length,
                })}
              </p>

              <ul className="max-h-40 space-y-2 overflow-y-auto text-sm">
                {issues.slice(0, 30).map((issue, index) => (
                  <li key={`${issue.row}-${issue.code}-${index}`}>
                    {issue.row !== null ? `${t("row")} ${issue.row}: ` : ""}

                    {issue.field ? `${issue.field} — ` : ""}

                    {t(issue.code)}
                  </li>
                ))}
              </ul>

              {issues.length > 30 && <p className="text-xs">{t("errorsLimited")}</p>}

              <p className="text-xs text-muted-foreground">{t("fixErrors")}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            {t("cancel")}
          </Button>

          <Button
            disabled={!canImport}
            onClick={() => {
              void handleImport();
            }}
          >
            {mutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}

            {t("confirmImport")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
