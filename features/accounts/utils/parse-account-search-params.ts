import { accountQuerySchema } from "../schemas/account-query.schema";

import type { AccountQuery } from "../types/account.types";

const allowedKeys = new Set(["page", "pageSize", "search", "status", "type"]);

export function parseAccountSearchParams(searchParams: URLSearchParams): AccountQuery | null {
  const values: Record<string, string> = {};

  for (const [key, value] of searchParams) {
    if (!allowedKeys.has(key) || Object.hasOwn(values, key)) {
      return null;
    }

    values[key] = value;
  }

  const result = accountQuerySchema.safeParse(values);

  return result.success ? result.data : null;
}
