"use client";

import {
  csvImportResultSchema,
  type TransactionExportInput,
} from "../schemas/transaction-csv.schema";

async function postJson(url: string, payload: unknown): Promise<Response> {
  return fetch(url, {
    method: "POST",

    credentials: "same-origin",

    cache: "no-store",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });
}

export async function exportTransactionsCsv(payload: TransactionExportInput): Promise<Blob> {
  const response = await postJson("/api/transactions/export", payload);

  if (!response.ok) {
    throw new Error(`CSV export failed: ${response.status}`);
  }

  return response.blob();
}

export async function importTransactionsCsv(csv: string) {
  const response = await postJson("/api/transactions/import", { csv });

  if (!response.ok && response.status !== 422) {
    throw new Error(`CSV import failed: ${response.status}`);
  }

  const data: unknown = await response.json();

  return csvImportResultSchema.parse(data);
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
