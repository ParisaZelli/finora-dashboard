import type { z } from "zod";

import type {
  accountSchema,
  accountStatusSchema,
  accountTypeSchema,
  accountWithBalanceSchema,
  accountListResponseSchema,
} from "../schemas/account.schema";

import type { accountQuerySchema } from "../schemas/account-query.schema";

export type Account = z.infer<typeof accountSchema>;

export type AccountType = z.infer<typeof accountTypeSchema>;

export type AccountStatus = z.infer<typeof accountStatusSchema>;

export type AccountWithBalance = z.infer<typeof accountWithBalanceSchema>;

export type AccountListResponse = z.infer<typeof accountListResponseSchema>;

export type AccountQuery = z.infer<typeof accountQuerySchema>;
