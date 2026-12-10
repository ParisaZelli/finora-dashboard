import { connection } from "next/server";

import { transactionQuerySchema } from "@/features/transactions/schemas/transaction.schema";

import { getTransactionList } from "@/server/repositories/transaction.repository";

const responseHeaders = {
  "Cache-Control": "no-store",
};

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);

  const result = transactionQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,

    pageSize: searchParams.get("pageSize") ?? undefined,

    status: searchParams.get("status") ?? undefined,
  });

  if (!result.success) {
    return Response.json(
      {
        code: "INVALID_QUERY",
        message: "Invalid transaction query.",
      },
      {
        status: 400,
        headers: responseHeaders,
      },
    );
  }

  const transactions = getTransactionList(result.data);

  return Response.json(transactions, {
    headers: responseHeaders,
  });
}
