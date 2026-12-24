import { z } from "zod";

export const accountTypeSchema = z.enum(["checking", "savings", "settlement", "cash"]);

export const accountStatusSchema = z.enum(["active", "inactive"]);

export const accountSchema = z.strictObject({
  id: z.string().regex(/^ACC-[1-9]\d*$/),

  name: z.string().trim().min(3).max(100),

  type: accountTypeSchema,

  status: accountStatusSchema,

  currency: z.literal("USD"),

  openingBalanceMinor: z.string().regex(/^(0|[1-9]\d*)$/),

  createdAt: z.iso.datetime(),

  updatedAt: z.iso.datetime(),
});

export const accountWithBalanceSchema = accountSchema.extend({
  balanceMinor: z.string().regex(/^(0|-?[1-9]\d*)$/),
});

export const accountListResponseSchema = z.strictObject({
  data: z.array(accountWithBalanceSchema),

  meta: z.strictObject({
    page: z.number().int().min(1),

    pageSize: z.number().int().min(1).max(100),

    totalItems: z.number().int().nonnegative(),

    totalPages: z.number().int().min(1),
  }),
});
