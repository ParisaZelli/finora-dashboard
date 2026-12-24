import { transactionQuerySchema } from "../schemas/transaction.schema";

export function parseTransactionSearchParams(searchParams: URLSearchParams) {
  const keys = new Set(searchParams.keys());

  const entries = Array.from(keys, (key) => {
    const values = searchParams.getAll(key);

    return [key, values.length === 1 ? values[0] : values] as const;
  });

  return transactionQuerySchema.safeParse(Object.fromEntries(entries));
}
