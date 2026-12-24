import { z } from "zod";

import { transactionTypeSchema } from "./transaction.schema";

import { usdToMinor } from "../utils/transaction-money";

const accountIdSchema = z.string().trim().min(1).max(64);

const categoryIdSchema = z.string().trim().min(1).max(64);

const descriptionSchema = z.string().trim().min(3).max(250);

// Server-side creation contract
export const createTransactionSchema = z.strictObject({
  accountId: accountIdSchema,

  categoryId: categoryIdSchema,

  type: transactionTypeSchema,

  amount: z.strictObject({
    amountMinor: z.string().regex(/^[1-9]\d{0,11}$/),

    currency: z.literal("USD"),
  }),

  description: descriptionSchema,

  occurredAt: z.iso.datetime(),
});

// Server-side update contract
export const updateTransactionSchema = createTransactionSchema.extend({
  expectedUpdatedAt: z.iso.datetime(),
});

// Client-side form contract
export const transactionFormSchema = z.object({
  accountId: accountIdSchema,

  categoryId: categoryIdSchema,

  type: transactionTypeSchema,

  amount: z.string().refine((value) => usdToMinor(value) !== null),

  description: descriptionSchema,

  occurredOn: z.iso.date(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;
