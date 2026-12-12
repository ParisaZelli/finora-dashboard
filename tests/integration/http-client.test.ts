// @vitest-environment jsdom

import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { http, HttpResponse } from "msw";
import { z } from "zod";

import { fetchJson } from "@/lib/http/http-client";

import { server } from "../mocks/server";

const endpoint = "http://localhost:3000/api/test";

const responseSchema = z.object({
  id: z.string(),
  name: z.string(),
});

beforeAll(() => {
  server.listen({
    onUnhandledFrame: "error",
  });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe("HTTP client", () => {
  it("returns validated response data", async () => {
    const result = await fetchJson("/api/test", responseSchema);

    expect(result).toEqual({
      id: "TEST-001",
      name: "Finora",
    });
  });

  it.each([
    [401, "UNAUTHORIZED"],
    [403, "FORBIDDEN"],
    [500, "SERVER_ERROR"],
  ])("handles HTTP %s errors", async (status, code) => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json(
          {
            code,
            message: "Request failed",
          },
          { status },
        ),
      ),
    );

    await expect(fetchJson("/api/test", responseSchema)).rejects.toMatchObject({
      name: "ApiError",
      status,
      code,
    });
  });

  it("rejects invalid API response contracts", async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json({
          id: null,
          name: 123,
        }),
      ),
    );

    await expect(fetchJson("/api/test", responseSchema)).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects malformed JSON responses", async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.text("Invalid JSON", {
          headers: {
            "Content-Type": "application/json",
          },
        }),
      ),
    );

    await expect(fetchJson("/api/test", responseSchema)).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("handles network failures", async () => {
    server.use(http.get(endpoint, () => HttpResponse.error()));

    await expect(fetchJson("/api/test", responseSchema)).rejects.toThrow();
  });
});
