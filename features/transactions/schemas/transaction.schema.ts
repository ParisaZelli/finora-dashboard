import { z } from "zod";

import { paginatedResponseSchema } from "@/types/api.types";

export const transactionStatusSchema = z.enum(["pending", "completed", "failed", "reversed"]);

export const transactionTypeSchema = z.enum(["income", "expense"]);

export const moneySchema = z.object({
  amountMinor: z.string().regex(/^\d+$/),
  currency: z.literal("USD"),
});

export const transactionSchema = z.object({
  id: z.string(),
  referenceNumber: z.string(),

  accountId: z.string(),
  categoryId: z.string(),

  type: transactionTypeSchema,
  status: transactionStatusSchema,

  amount: moneySchema,

  description: z.string(),

  occurredAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const positiveIntegerQuerySchema = z.union([
  z.number(),
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number),
]);

export const transactionQuerySchema = z
  .strictObject({
    // Pagination
    page: positiveIntegerQuerySchema.pipe(z.number().int().min(1).max(100000)).default(1),

    pageSize: positiveIntegerQuerySchema.pipe(z.number().int().min(1).max(100)).default(10),

    // Search
    search: z.string().trim().max(100).optional(),

    // Filters
    status: z.enum(["all", "pending", "completed", "failed", "reversed"]).default("all"),

    type: z.enum(["all", "income", "expense"]).optional(),

    accountId: z.string().trim().min(1).max(64).optional(),

    categoryId: z.string().trim().min(1).max(64).optional(),

    // Date range
    from: z.iso.date().optional(),

    to: z.iso.date().optional(),

    // Sorting
    sortBy: z.enum(["occurredAt", "amount", "referenceNumber"]).optional(),

    sortOrder: z.enum(["asc", "desc"]).optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    message: "Start date must be before or equal to end date.",
    path: ["to"],
  });

export const transactionListResponseSchema = paginatedResponseSchema(transactionSchema);
