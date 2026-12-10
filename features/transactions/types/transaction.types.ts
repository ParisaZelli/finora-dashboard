import type { z } from "zod";

import type {
  transactionSchema,
  transactionTypeSchema,
  transactionStatusSchema,
  transactionQuerySchema,
  transactionListResponseSchema,
  moneySchema,
} from "../schemas/transaction.schema";

export type Transaction = z.infer<typeof transactionSchema>;

export type TransactionType = z.infer<typeof transactionTypeSchema>;

export type TransactionStatus = z.infer<typeof transactionStatusSchema>;

export type TransactionQuery = z.infer<typeof transactionQuerySchema>;

export type TransactionListResponse = z.infer<typeof transactionListResponseSchema>;

export type Money = z.infer<typeof moneySchema>;
