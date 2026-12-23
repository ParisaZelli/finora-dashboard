import Papa from "papaparse";

import {
  MAX_IMPORT_BYTES,
  MAX_IMPORT_ROWS,
  type CsvIssue,
} from "../schemas/transaction-csv.schema";

import {
  transactionFormSchema,
  createTransactionSchema,
  type CreateTransactionInput,
} from "../schemas/transaction-write.schema";

import type { Transaction } from "../types/transaction.types";

import { minorToUsdInput, usdToMinor } from "./transaction-money";

export const IMPORT_HEADERS = [
  "accountId",
  "categoryId",
  "type",
  "amount",
  "currency",
  "description",
  "occurredOn",
] as const;

const EXPORT_HEADERS = [
  "id",
  "referenceNumber",
  "accountId",
  "categoryId",
  "type",
  "status",
  "amount",
  "currency",
  "description",
  "occurredAt",
  "createdAt",
  "updatedAt",
];

interface CsvReferenceOptions {
  accountIds: string[];
  categoryIds: string[];
}

interface CsvPreviewRecord {
  row: number;
  payload: CreateTransactionInput;
}

export interface CsvPreview {
  totalRows: number;
  records: CsvPreviewRecord[];
  issues: CsvIssue[];
}

function createIssue(
  code: CsvIssue["code"],
  row: number | null = null,
  field: string | null = null,
): CsvIssue {
  return {
    code,
    row,
    field,
  };
}

function failedPreview(code: CsvIssue["code"]): CsvPreview {
  return {
    totalRows: 0,
    records: [],
    issues: [createIssue(code)],
  };
}

export function parseTransactionCsv(text: string, options: CsvReferenceOptions): CsvPreview {
  const size = new TextEncoder().encode(text).byteLength;

  if (size > MAX_IMPORT_BYTES) {
    return failedPreview("tooLarge");
  }

  if (!text.trim()) {
    return failedPreview("emptyFile");
  }

  const parsed = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), {
    delimiter: ",",
    header: false,
    dynamicTyping: false,
    skipEmptyLines: "greedy",
  });

  if (parsed.errors.length > 0) {
    return failedPreview("invalidCsv");
  }

  const [header, ...rows] = parsed.data;

  if (
    !header ||
    header.length !== IMPORT_HEADERS.length ||
    !IMPORT_HEADERS.every((column, index) => header[index] === column)
  ) {
    return failedPreview("invalidHeader");
  }

  if (rows.length === 0) {
    return failedPreview("emptyFile");
  }

  if (rows.length > MAX_IMPORT_ROWS) {
    return failedPreview("tooManyRows");
  }

  const records: CsvPreviewRecord[] = [];
  const issues: CsvIssue[] = [];

  rows.forEach((columns, index) => {
    const row = index + 2;

    if (columns.length !== IMPORT_HEADERS.length) {
      issues.push(createIssue("invalidColumns", row));

      return;
    }

    const [accountId, categoryId, type, amount, currency, description, occurredOn] = columns;

    const formResult = transactionFormSchema.safeParse({
      accountId,
      categoryId,
      type,
      amount,
      description,
      occurredOn,
    });

    if (!formResult.success) {
      formResult.error.issues.forEach((issue) => {
        issues.push(createIssue("invalidField", row, String(issue.path[0] ?? "row")));
      });

      return;
    }

    if (currency?.trim() !== "USD") {
      issues.push(createIssue("invalidField", row, "currency"));

      return;
    }

    const values = formResult.data;

    if (!options.accountIds.includes(values.accountId)) {
      issues.push(createIssue("invalidReference", row, "accountId"));

      return;
    }

    if (!options.categoryIds.includes(values.categoryId)) {
      issues.push(createIssue("invalidReference", row, "categoryId"));

      return;
    }

    const amountMinor = usdToMinor(values.amount);

    if (amountMinor === null) {
      issues.push(createIssue("invalidField", row, "amount"));

      return;
    }

    const payload = createTransactionSchema.safeParse({
      accountId: values.accountId,
      categoryId: values.categoryId,
      type: values.type,

      amount: {
        amountMinor,
        currency: "USD",
      },

      description: values.description,

      occurredAt: `${values.occurredOn}T00:00:00.000Z`,
    });

    if (!payload.success) {
      issues.push(createIssue("invalidField", row));

      return;
    }

    records.push({
      row,
      payload: payload.data,
    });
  });

  return {
    totalRows: rows.length,
    records,
    issues,
  };
}

export function writeSafeCsv(fields: readonly string[], rows: string[][]): string {
  const csv = Papa.unparse(
    {
      fields: [...fields],
      data: rows,
    },
    {
      delimiter: ",",
      quotes: true,
      newline: "\r\n",

      escapeFormulae: /(?:^[\t\r\n]|^[\s\uFEFF]*[=+\-@＝＋－＠])/,
    },
  );

  return `\uFEFF${csv}`;
}

export function buildTransactionsExportCsv(transactions: readonly Transaction[]): string {
  const rows = transactions.map((transaction) => [
    transaction.id,
    transaction.referenceNumber,
    transaction.accountId,
    transaction.categoryId,
    transaction.type,
    transaction.status,

    minorToUsdInput(transaction.amount.amountMinor),

    transaction.amount.currency,
    transaction.description,
    transaction.occurredAt,
    transaction.createdAt,
    transaction.updatedAt,
  ]);

  return writeSafeCsv(EXPORT_HEADERS, rows);
}

export function buildImportTemplate(): string {
  return writeSafeCsv(IMPORT_HEADERS, [
    ["ACC-1", "CAT-1", "income", "250.75", "USD", "Example transaction", "2026-12-10"],
  ]);
}
