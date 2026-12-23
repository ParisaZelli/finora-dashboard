import { z } from "zod";

import { transactionQuerySchema } from "./transaction.schema";

export const MAX_IMPORT_BYTES = 512 * 1024;
export const MAX_IMPORT_ROWS = 500;
export const MAX_EXPORT_ROWS = 5000;

export const transactionExportSchema = z.discriminatedUnion("mode", [
  z.strictObject({
    mode: z.literal("filtered"),
    query: transactionQuerySchema,
  }),

  z.strictObject({
    mode: z.literal("selected"),

    ids: z
      .array(z.string().min(1).max(64))
      .min(1)
      .max(100)
      .refine((ids) => new Set(ids).size === ids.length),
  }),
]);

export const transactionImportSchema = z.strictObject({
  csv: z.string().min(1).max(MAX_IMPORT_BYTES),
});

export const csvIssueSchema = z.object({
  row: z.number().int().positive().nullable(),

  field: z.string().nullable(),

  code: z.enum([
    "emptyFile",
    "tooLarge",
    "invalidHeader",
    "invalidCsv",
    "tooManyRows",
    "invalidColumns",
    "invalidField",
    "invalidReference",
  ]),
});

export const csvImportResultSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    imported: z.number().int().nonnegative(),
    alreadyImported: z.boolean(),
  }),

  z.object({
    ok: z.literal(false),
    issues: z.array(csvIssueSchema),
  }),
]);

export type TransactionExportInput = z.infer<typeof transactionExportSchema>;

export type CsvIssue = z.infer<typeof csvIssueSchema>;

export type CsvImportResult = z.infer<typeof csvImportResultSchema>;
