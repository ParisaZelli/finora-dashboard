import { z } from "zod";

import { accountStatusSchema, accountTypeSchema } from "./account.schema";

const positiveIntegerSchema = z
  .union([
    z.number(),

    z
      .string()
      .regex(/^[1-9]\d*$/)
      .transform(Number),
  ])
  .pipe(z.number().int().positive());

export const accountQuerySchema = z.strictObject({
  page: positiveIntegerSchema.pipe(z.number().max(100_000)).default(1),

  pageSize: positiveIntegerSchema.pipe(z.number().max(100)).default(10),

  search: z.string().trim().max(100).default(""),

  status: z.union([z.literal("all"), accountStatusSchema]).default("all"),

  type: z.union([z.literal("all"), accountTypeSchema]).default("all"),
});
