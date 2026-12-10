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

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),

  pageSize: z.coerce.number().int().min(1).max(100).default(10),

  status: z.enum(["all", "pending", "completed", "failed", "reversed"]).default("all"),
});

export const transactionListResponseSchema = paginatedResponseSchema(transactionSchema);
