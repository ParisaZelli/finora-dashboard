import "server-only";

import type { ZodType } from "zod";

import type { TransactionWriteResult } from "../repositories/transaction.repository";
import { MAX_TRANSACTION_JSON_BYTES, readLimitedJson } from "./read-limited-json";

const noStoreHeaders = {
  "Cache-Control": "private, no-store",
};

function errorResponse(code: string, message: string, status: number): Response {
  return Response.json(
    {
      code,
      message,
    },
    {
      status,
      headers: noStoreHeaders,
    },
  );
}

type BodyResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      response: Response;
    };

export async function readTransactionWriteBody<T>(
  request: Request,
  schema: ZodType<T>,
  maxBytes = MAX_TRANSACTION_JSON_BYTES,
): Promise<BodyResult<T>> {
  const origin = request.headers.get("origin");

  if (origin !== new URL(request.url).origin) {
    return {
      ok: false,
      response: errorResponse("INVALID_ORIGIN", "Request origin is not allowed.", 403),
    };
  }

  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();

  if (contentType !== "application/json") {
    return {
      ok: false,
      response: errorResponse("UNSUPPORTED_MEDIA_TYPE", "Expected application/json.", 415),
    };
  }

  const body = await readLimitedJson(request, maxBytes);

  if (!body.ok) {
    return {
      ok: false,
      response: Response.json(
        {
          code: body.code,
          message:
            body.code === "PAYLOAD_TOO_LARGE"
              ? "Request payload is too large."
              : "Invalid JSON request body.",
        },
        {
          status: body.code === "PAYLOAD_TOO_LARGE" ? 413 : 400,
          headers: {
            "Cache-Control": "private, no-store",
          },
        },
      ),
    };
  }

  const result = schema.safeParse(body.data);

  if (!result.success) {
    return {
      ok: false,
      response: errorResponse("VALIDATION_ERROR", "Invalid transaction data.", 400),
    };
  }

  return {
    ok: true,
    data: result.data,
  };
}

export function transactionWriteResponse(
  result: TransactionWriteResult,
  successStatus = 200,
): Response {
  if (result.ok) {
    return Response.json(result.data, {
      status: successStatus,
      headers: noStoreHeaders,
    });
  }

  switch (result.code) {
    case "INVALID_REFERENCE":
      return errorResponse(result.code, "Invalid account or category.", 422);

    case "NOT_FOUND":
      return errorResponse(result.code, "Transaction not found.", 404);

    case "NOT_EDITABLE":
      return errorResponse(result.code, "Only pending transactions can be edited.", 409);

    case "CONFLICT":
      return errorResponse(result.code, "The transaction has been modified.", 409);

    case "INVALID_TRANSITION":
      return errorResponse(result.code, "This status transition is not allowed.", 409);
  }
}
