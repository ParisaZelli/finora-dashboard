import type { z } from "zod";

import { apiErrorResponseSchema } from "@/types/api.types";

import { ApiError } from "./api-error";

export async function fetchJson<T>(
  path: `/api/${string}`,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  const url = new URL(path, window.location.origin);

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    payload = null;
  }

  if (!response.ok) {
    const parsedError = apiErrorResponseSchema.safeParse(payload);

    throw new ApiError(
      response.status,
      parsedError.success ? parsedError.data.code : "HTTP_ERROR",
      parsedError.success ? parsedError.data.message : "Request failed.",
    );
  }

  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new ApiError(
      response.status,
      "INVALID_RESPONSE",
      "The API returned an unexpected response.",
    );
  }

  return result.data;
}
