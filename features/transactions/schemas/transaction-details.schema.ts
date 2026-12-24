import { z } from "zod";

import { transactionSchema, transactionStatusSchema } from "./transaction.schema";

const eventBase = {
  id: z.string().min(1),
};

export const transactionHistoryEventSchema = z.discriminatedUnion("kind", [
  z.object({
    ...eventBase,
    kind: z.literal("snapshot"),
    at: z.null(),
    status: transactionStatusSchema,
  }),

  z.object({
    ...eventBase,
    kind: z.literal("created"),
    at: z.iso.datetime(),
    status: transactionStatusSchema,
  }),

  z.object({
    ...eventBase,
    kind: z.literal("edited"),
    at: z.iso.datetime(),
    status: transactionStatusSchema,
  }),

  z.object({
    ...eventBase,
    kind: z.literal("status_changed"),
    at: z.iso.datetime(),

    fromStatus: transactionStatusSchema,
    toStatus: transactionStatusSchema,
  }),
]);

export const transactionDetailsSchema = z.object({
  transaction: transactionSchema,

  history: z.array(transactionHistoryEventSchema),
});

export const changeTransactionStatusSchema = z.strictObject({
  status: z.enum(["completed", "failed", "reversed"]),

  expectedUpdatedAt: z.iso.datetime(),
});

export type TransactionHistoryEvent = z.infer<typeof transactionHistoryEventSchema>;

export type TransactionDetails = z.infer<typeof transactionDetailsSchema>;

export type ChangeTransactionStatusInput = z.infer<typeof changeTransactionStatusSchema>;
